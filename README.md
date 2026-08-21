# 🌤️ Atmosphere — Weather Web Application (BTech CSE Project)

A complete, modern, responsive **Weather Web Application** built using pure HTML5, Vanilla CSS3, and JavaScript (ES6+ async/await). This project demonstrates real-time REST API consumption, JSON payload handling, HTML5 Browser Geolocation API integration, dynamic glassmorphism UI rendering, and robust error handling.

---

## 1. Project Overview

**Atmosphere** is a live meteorological dashboard designed as a capstone project for BTech Computer Science & Engineering students. It enables users to:
* Search real-time weather metrics for any city across the world.
* Auto-detect current location coordinates using the browser's native **Geolocation API**.
* View comprehensive weather metrics (Temperature, Feels-like, Humidity, Wind Speed, Atmospheric Pressure, Visibility, Sunrise, and Sunset).
* Enjoy dynamic visual themes that automatically adapt background ambient glows based on weather conditions (Clear, Clouds, Rain, Thunderstorm, Snow, Fog).
* Experience seamless dual-engine REST API handling (OpenWeatherMap API with automatic zero-key fallback to Open-Meteo API).

---

## 2. Key Features

* **City Weather Search**: Instant REST lookup by city name with input validation.
* **📍 Geolocation Auto-Detection**: Uses HTML5 `navigator.geolocation` to request GPS coordinates and fetch local weather.
* **Real-Time Weather Dashboard**:
  * Temperature in °C & Feels-like temperature.
  * High-resolution weather icons & condition descriptions.
  * 6 visual metric cards: 💧 Humidity, 💨 Wind Speed & Direction, 🌡️ Pressure, 👁️ Visibility, 🌅 Sunrise, and 🌇 Sunset.
* **Dynamic Background Themes**: Visual ambience shifts according to live weather conditions.
* **Dual API Engine & Seamless Out-Of-The-Box Demo**: Pre-configured with keyless Open-Meteo REST API fallback so evaluators can run the project immediately without generating API keys, while also allowing key input for OpenWeather.
* **Comprehensive Error Handling**: Toast alert system handling missing cities, rate limits, network disconnects, and denied location permissions.
* **Glassmorphism Design System**: Modern, responsive layout with CSS custom properties, backdrop blur, glowing ambient blobs, and smooth keyframe transitions.

---

## 3. Technology Stack

* **Frontend Structure**: HTML5 (Semantic elements: `<header>`, `<main>`, `<article>`, `<section>`, `<footer>`).
* **Styling**: Vanilla CSS3 (Custom properties/variables, Flexbox, CSS Grid, Glassmorphism `backdrop-filter`, Keyframes).
* **Scripting**: Vanilla JavaScript (ES6+ modules, `async/await`, `fetch` API, DOM Manipulation, `localStorage`).
* **External APIs**:
  * OpenWeatherMap REST API (`api.openweathermap.org`)
  * Open-Meteo REST API (`api.open-meteo.com`)
  * Nominatim Geocoding API (`nominatim.openstreetmap.org`)
* **Browser APIs**: HTML5 Geolocation API (`navigator.geolocation`).

---

## 4. How APIs Work in This Project

An **Application Programming Interface (API)** acts as a bridge allowing our web client to request weather data from a remote server over HTTP.

### Complete API Flow Diagram:

```text
User Enters City / Clicks "Use My Location"
                  ↓
       JavaScript Input Validation
                  ↓
       Fetch API (HTTP GET Request)
                  ↓
       Remote Weather REST API Server
                  ↓
        JSON Response Received
                  ↓
       JSON Parsing (`await response.json()`)
                  ↓
  Data Normalization & Error Validation
                  ↓
    Dynamic HTML & CSS DOM Updates
```

---

## 5. How to Obtain an OpenWeather API Key

1. Visit the [OpenWeatherMap Website](https://openweathermap.org/).
2. Click **Create an Account** and complete registration.
3. Log into your dashboard and navigate to the **API Keys** tab.
4. Copy your default 32-character API key (or generate a new one).
*Note: New OpenWeather keys usually take 10 to 30 minutes to activate after generation.*

---

## 6. Where to Place the API Key

You can configure your API key in **two simple ways**:

### Option A: Via the Web Application Interface (Recommended)
1. Launch `index.html` in your browser.
2. Click the **⚙️ API Settings** button in the top right corner.
3. Paste your key in the **OpenWeather API Key** field and click **Save API Key**.
4. The key will be saved safely in your browser's `localStorage`.

### Option B: Directly in `script.js`
Open `script.js` and locate line 18:
```javascript
const CONFIG = {
    OPENWEATHER_KEY: 'PASTE_YOUR_32_CHARACTER_API_KEY_HERE',
    OPENWEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5/weather',
    ...
};
```

> **🔒 Security Note on Frontend API Keys:**
> Exposing API keys directly in client-side JavaScript (`script.js`) means any user can inspect the web page source code and extract the key. 
> **Production Best Practice:** In a commercial project, the frontend should send requests to a backend proxy server (Node.js/Express, Python/FastAPI), which securely stores the API key in environment variables (`.env`) and forwards requests to OpenWeather.

---

## 7. How the Fetch API Works

The JavaScript `fetch()` API is a modern, promise-based method for making asynchronous network requests over HTTP.

```javascript
// Example code snippet from script.js
async function fetchWeatherData(url) {
    // 1. Initiate HTTP GET Request asynchronously
    const response = await fetch(url);

    // 2. Check HTTP Response Status (200 OK vs 404/500)
    if (!response.ok) {
        throw new Error(`HTTP Error Status: ${response.status}`);
    }

    // 3. Parse JSON response body into a JavaScript Object
    const data = await response.json();
    return data;
}
```

---

## 8. How the Browser Geolocation API Works

The HTML5 Geolocation API allows web applications to access the user's geographical coordinates (Latitude & Longitude) with user consent.

```javascript
navigator.geolocation.getCurrentPosition(
    (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        getWeatherByCoordinates(lat, lon);
    },
    (error) => {
        // Handle PERMISSION_DENIED, POSITION_UNAVAILABLE, or TIMEOUT
        console.error(error.message);
    }
);
```

---

## 9. How JSON Data is Processed

When the API returns a raw JSON string, `response.json()` parses it into a JavaScript object:

```json
{
  "name": "Delhi",
  "sys": { "country": "IN", "sunrise": 1723422000, "sunset": 1723470720 },
  "main": { "temp": 28.4, "feels_like": 31.2, "humidity": 65, "pressure": 1013 },
  "wind": { "speed": 4.2, "deg": 310 },
  "weather": [{ "main": "Clear", "description": "clear sky", "icon": "01d" }]
}
```

Our `normalizeOpenWeatherData()` function extracts these key-value pairs:
```javascript
const city = data.name; // "Delhi"
const temperature = Math.round(data.main.temp); // 28
const humidity = data.main.humidity; // 65
```

---

## 10. How to Run the Project

Since this project uses Vanilla HTML5, CSS3, and JS, **no npm installation or build process is required**.

### Method 1: Double-Click (Direct Launch)
* Double-click `index.html` to open it in Google Chrome, Microsoft Edge, Firefox, or Safari.

### Method 2: Local Web Server (Recommended)
Using a local server avoids CORS restrictions when testing local files:

* **VS Code Live Server**: Open workspace folder in VS Code, right-click `index.html`, and select **"Open with Live Server"**.
* **Python HTTP Server**:
  ```bash
  python -m http.server 8000
  ```
  Open `http://localhost:8000` in your web browser.

---

## 11. Common Errors and Troubleshooting

| Error | Possible Cause | Solution |
| :--- | :--- | :--- |
| `City not found` | Typo in city name or non-existent location | Verify city spelling (e.g. "Mumbai", "London") |
| `401 Unauthorized` | Invalid or inactive OpenWeather API Key | Check key in API Settings modal or wait 20 min for key activation |
| `Permission denied` | User blocked location permission prompt | Click lock icon in browser URL bar to grant location permissions |
| `TypeError: Failed to fetch` | Device offline or network connection issue | Verify internet connectivity |

---

## 12. Future Improvements (V2 Roadmap)

1. **5-Day Weather Forecast**: Add a weekly forecast carousel section.
2. **Unit Switcher**: Toggle between Metric (°C, m/s) and Imperial (°F, mph).
3. **Favorites / Search History**: Save recently searched cities in `localStorage`.
4. **Backend Node.js Express Proxy**: Hide API keys on a secure backend server.
5. **Interactive Weather Radar Map**: Integrate Leaflet.js with OpenWeather tile layers.

---

## 13. Project File Structure

```text
weather-app/
│
├── index.html       # HTML5 Semantic Layout & Markup
├── style.css        # Vanilla CSS3 Glassmorphism & Themes
├── script.js        # ES6+ REST API Engine & Geolocation Logic
└── README.md        # Comprehensive BTech Project Documentation
```

---
*Created for BTech CSE College Project Demonstration.*
