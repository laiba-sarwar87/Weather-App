// Weather App
// 1) City name -> latitude/longitude (Open-Meteo Geocoding API)
// 2) Latitude/longitude -> live weather + 5-day forecast (Open-Meteo Forecast API)
// No API key is needed for this non-commercial learning project.

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const statusText = document.getElementById("status");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastBox = document.getElementById("forecast");
const hourlySection = document.getElementById("hourlySection");
const hourlyBox = document.getElementById("hourly");
const unitToggle = document.getElementById("unitToggle");
const themeToggle = document.getElementById("themeToggle");

let unit = "celsius";
let lastWeather = null;

// Open-Meteo returns a WMO weather code. This turns the code into words + an icon.
function describeWeather(code) {
  if (code === 0) return { text: "Clear sky", icon: "☀" };
  if ([1, 2].includes(code)) return { text: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { text: "Cloudy", icon: "☁" };
  if ([45, 48].includes(code)) return { text: "Foggy", icon: "≋" };
  if ([51, 53, 55, 56, 57].includes(code)) return { text: "Drizzle", icon: "🌦" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { text: "Rain", icon: "🌧" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { text: "Snow", icon: "❄" };
  if ([95, 96, 99].includes(code)) return { text: "Thunderstorm", icon: "⛈" };
  return { text: "Weather update", icon: "🌍" };
}

function showTemperature(celsius) {
  const value = unit === "celsius" ? celsius : (celsius * 9) / 5 + 32;
  return `${Math.round(value)}°${unit === "celsius" ? "C" : "F"}`;
}

function showTime(isoTime) {
  if (!isoTime) return "--";
  const [hourText, minute] = isoTime.slice(11, 16).split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

function showWind(kmPerHour) {
  return unit === "celsius"
    ? `${Math.round(kmPerHour)} km/h`
    : `${Math.round(kmPerHour * 0.621371)} mph`;
}

async function findCity(cityName) {
  const params = new URLSearchParams({
    name: cityName,
    count: "1",
    language: "en",
    format: "json",
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!response.ok) throw new Error("City search is not available right now.");

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" was not found. Check the spelling and try again.`);
  }
  return data.results[0];
}

async function fetchWeather(place) {
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    forecast_days: "5",
    timezone: "auto",
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error("Live weather is not available right now. Please try again.");
  return response.json();
}

function renderWeather(place, weather) {
  const current = weather.current;
  const condition = describeWeather(current.weather_code);

  document.getElementById("cityName").textContent = place.name;
  document.getElementById("countryName").textContent =
    [place.admin1, place.country].filter(Boolean).join(", ");
  document.getElementById("condition").textContent = condition.text;
  document.getElementById("weatherIcon").textContent = condition.icon;
  document.getElementById("temperature").textContent = showTemperature(current.temperature_2m);
  document.getElementById("feelsLike").textContent = showTemperature(current.apparent_temperature);
  document.getElementById("humidity").textContent = `${Math.round(current.relative_humidity_2m)}%`;
  document.getElementById("wind").textContent = showWind(current.wind_speed_10m);

  document.getElementById("sunrise").textContent = showTime(weather.daily.sunrise[0]);
  document.getElementById("sunset").textContent = showTime(weather.daily.sunset[0]);

  const rainToday = weather.daily.precipitation_probability_max[0];
  document.getElementById("rainChance").textContent =
    rainToday === null || rainToday === undefined ? "—" : `${Math.round(rainToday)}%`;

  forecastBox.innerHTML = weather.daily.time.map((date, index) => {
    const day = new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short" });
    const dailyCondition = describeWeather(weather.daily.weather_code[index]);
    return `
      <article>
        <span class="day">${index === 0 ? "Today" : day}</span>
        <div class="icon" aria-hidden="true">${dailyCondition.icon}</div>
        <strong>${showTemperature(weather.daily.temperature_2m_max[index])}</strong>
        <small>${showTemperature(weather.daily.temperature_2m_min[index])} · ${dailyCondition.text}</small>
      </article>`;
  }).join("");

  const currentHour = current.time.slice(0, 13);
  let startIndex = weather.hourly.time.findIndex((time) => time.slice(0, 13) === currentHour);
  if (startIndex < 0) startIndex = 0;

  hourlyBox.innerHTML = weather.hourly.time.slice(startIndex, startIndex + 6).map((time, offset) => {
    const index = startIndex + offset;
    const hourlyCondition = describeWeather(weather.hourly.weather_code[index]);
    const rain = weather.hourly.precipitation_probability[index];
    return `
      <article>
        <span class="time">${offset === 0 ? "Now" : time.slice(11, 16)}</span>
        <div class="icon" aria-hidden="true">${hourlyCondition.icon}</div>
        <strong>${showTemperature(weather.hourly.temperature_2m[index])}</strong>
        <small>${rain === null || rain === undefined ? hourlyCondition.text : `${Math.round(rain)}% rain`}</small>
      </article>`;
  }).join("");

  weatherCard.hidden = false;
  hourlySection.hidden = false;
  forecastSection.hidden = false;
  statusText.textContent = `Updated for ${place.name}.`;
  statusText.classList.remove("error");
}

async function loadWeather(cityName) {
  statusText.textContent = `Loading weather for ${cityName}…`;
  statusText.classList.remove("error");

  try {
    const place = await findCity(cityName);
    const weather = await fetchWeather(place);
    lastWeather = { place, weather };
    localStorage.setItem("weatherAppLastCity", place.name);
    renderWeather(place, weather);
  } catch (error) {
    statusText.textContent = error.message || "Something went wrong. Please try again.";
    statusText.classList.add("error");
  }
}

document.querySelectorAll("[data-city]").forEach((button) => {
  button.addEventListener("click", () => {
    cityInput.value = button.dataset.city;
    loadWeather(button.dataset.city);
  });
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const cityName = cityInput.value.trim();
  if (cityName) loadWeather(cityName);
});

function applyTheme(theme) {
  const isLight = theme === "light";
  document.body.classList.toggle("light", isLight);
  themeToggle.textContent = isLight ? "Dark" : "Light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  localStorage.setItem("weatherAppTheme", theme);
}

themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});

applyTheme(localStorage.getItem("weatherAppTheme") || "dark");

unitToggle.addEventListener("click", () => {
  unit = unit === "celsius" ? "fahrenheit" : "celsius";
  unitToggle.textContent = unit === "celsius" ? "°F" : "°C";
  unitToggle.setAttribute("aria-pressed", String(unit === "fahrenheit"));
  if (lastWeather) renderWeather(lastWeather.place, lastWeather.weather);
});

// Show the last searched city first. On the first visit, show Lahore.
const lastCity = localStorage.getItem("weatherAppLastCity") || "Lahore";
cityInput.value = lastCity;
loadWeather(lastCity);
