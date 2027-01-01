# Weather App

A live weather app built with HTML, CSS and vanilla JavaScript. Search any city to see its current weather and a 5-day forecast.

## Features

- Search weather by city name
- Live temperature, feels-like temperature, humidity and wind speed
- Rain probability for today
- Sunrise and sunset times
- Next 6 hours forecast with temperature and rain probability
- 5-day forecast with daily high and low temperatures
- Celsius / Fahrenheit toggle
- Light / dark theme toggle that remembers the selected theme
- Loading and error messages, including “city not found”
- Responsive glass-style interface for mobile and desktop
- Keyboard focus styles, screen-reader status updates and reduced-motion support
- Quick shortcuts for Lahore, Karachi, Islamabad and Faisalabad
- Remembers the last searched city in the browser
- Lahore weather loads by default on the first visit

## How It Works

1. The city name is sent to the Open-Meteo Geocoding API to find its latitude and longitude.
2. Those coordinates are sent to the Open-Meteo Forecast API.
3. JavaScript reads the JSON response and updates the page with the current weather and forecast.
4. WMO weather codes from the API are converted into readable conditions such as “Clear sky”, “Rain” and “Thunderstorm”.

No API key is required for this non-commercial learning project.

## Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML5 | Page structure and accessible search form |
| CSS3 | Responsive layout and glass-style design |
| JavaScript | API requests with `fetch`, JSON handling, unit conversion and DOM updates |
| Open-Meteo API | City search, live weather and forecast data |

## What I Learned

- Working with two connected APIs in one project
- Using `async` / `await` and `fetch`
- Handling loading, success and error states
- Reading nested JSON data for current and daily weather
- Converting temperature and wind-speed units
- Building a responsive interface without a framework

## Project Structure

```text
Weather-App/
├── index.html
├── style.css
├── script.js
├── favicon.svg
├── LICENSE
└── README.md
```

## Run Locally

```bash
git clone https://github.com/laiba-sarwar87/Weather-App.git
cd Weather-App
```

Then open `index.html` in a web browser. An internet connection is required for live weather data.

## License

This project is available under the [MIT License](LICENSE).

## Data Source

Weather data is provided by [Open-Meteo](https://open-meteo.com/).

## Author

**Laiba Sarwar**  
GitHub: [@laiba-sarwar87](https://github.com/laiba-sarwar87)
