# Atmosphere - Weather Web App

## About
Atmosphere is a simple web application that shows real-time weather information for any city. It can also auto-detect your location using your browser's geolocation to display local weather. If you don't have an OpenWeather API key, it automatically falls back to using the Open-Meteo API so the project works out of the box without any setup.

## Features
- Search current weather by city name.
- Auto-detect location using browser Geolocation API.
- Shows temperature, feels-like temp, min/max temp, humidity, wind speed & direction, pressure, visibility, sunrise, and sunset times.
- Background themes automatically change based on weather conditions (Clear, Clouds, Rain, Snow, Mist, Thunderstorm).
- Settings modal to enter and save an OpenWeather API key in `localStorage`.
- Popup toast notifications for error handling (e.g. invalid city or denied location permission).

## Technologies Used
- **HTML5** - Page structure and semantic tags.
- **CSS3** - Layout styling using Flexbox, CSS Grid, and dynamic weather themes.
- **JavaScript (ES6+)** - Fetch API (`async/await`), DOM manipulation, and browser Geolocation API.
- **APIs** - OpenWeather API, Open-Meteo API (keyless fallback), and Nominatim API for reverse geocoding.

## How to Run
Since this project is built with plain HTML, CSS, and JavaScript, no `npm install` or build process is required.

1. Download or clone this repository.
2. Open `index.html` directly in your browser (Chrome, Edge, Firefox, etc.).
3. Or, run it using a local server like VS Code **Live Server** extension or Python:
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

*(Optional)* You can click on **API Settings** in the top right corner to save your own OpenWeather API key. If left blank, it uses Open-Meteo automatically.

## How It Works
1. The user inputs a city name or clicks the "Use My Location" button.
2. `script.js` makes an HTTP GET request to the OpenWeather API (or Open-Meteo API if no key is saved) using the `fetch()` API.
3. The API sends back weather details in JSON format.
4. The JavaScript script parses the JSON response, extracts fields like temperature and humidity, and updates the DOM elements in `index.html` to display the data.

## Project Structure
- `index.html` - Contains the HTML structure, search bar, weather cards, and settings modal.
- `style.css` - Contains styling, layout grids, animations, and weather theme styles.
- `script.js` - Contains JavaScript logic for API fetching, geolocation, DOM updates, and error handling.
- `README.md` - Project documentation.

## Future Improvements
- Add a 5-day weather forecast section.
- Add a toggle switch to change between Celsius (°C) and Fahrenheit (°F).
- Save recently searched cities in `localStorage` for quick access.
- Build a backend server (Node.js/Express) to store the API key securely instead of keeping it on the client side.

