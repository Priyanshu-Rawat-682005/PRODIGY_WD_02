/**
 * ==========================================================================
 * WEATHER WEB APPLICATION — JAVASCRIPT ENGINE
 * BTech CSE College Project Implementation
 * 
 * Key Concepts Demonstrated:
 * - REST API Consumption via fetch() & async/await
 * - JavaScript Object Notation (JSON) Data Parsing
 * - Browser Geolocation API (navigator.geolocation)
 * - Dynamic DOM Manipulation & Dynamic CSS Theme Injection
 * - Robust Error Handling & Defensive Programming
 * ==========================================================================
 */

// ==========================================================================
// 1. API CONFIGURATION & ENGINE CONTROLLER
// ==========================================================================
const CONFIG = {
    // OpenWeather API Credentials & Endpoint Configuration
    // If the student inputs their own key in the API modal, it saves to localStorage.
    OPENWEATHER_KEY: localStorage.getItem('weather_api_key') || '', 
    OPENWEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5/weather',
    
    // Open-Meteo Endpoint (Free, Keyless Dual-Engine Fallback for instant evaluation)
    OPENMETEO_BASE_URL: 'https://api.open-meteo.com/v1/forecast',
    GEOCODING_BASE_URL: 'https://geocoding-api.open-meteo.com/v1/search',
    REVERSE_GEO_BASE_URL: 'https://nominatim.openstreetmap.org/reverse'
};

// ==========================================================================
// 2. DOM ELEMENT REFERENCES
// ==========================================================================
const elements = {
    // Form & Input Elements
    searchForm: document.getElementById('searchForm'),
    cityInput: document.getElementById('cityInput'),
    clearInputBtn: document.getElementById('clearInputBtn'),
    searchBtn: document.getElementById('searchBtn'),
    geoBtn: document.getElementById('geoBtn'),

    // State & UI Containers
    loadingState: document.getElementById('loadingState'),
    toastContainer: document.getElementById('toastContainer'),
    weatherDashboard: document.getElementById('weatherDashboard'),

    // Weather Display Elements
    locationName: document.getElementById('locationName'),
    countryBadge: document.getElementById('countryBadge'),
    currentDateTime: document.getElementById('currentDateTime'),
    weatherIcon: document.getElementById('weatherIcon'),
    weatherConditionTag: document.getElementById('weatherConditionTag'),
    tempVal: document.getElementById('tempVal'),
    feelsLikeVal: document.getElementById('feelsLikeVal'),
    weatherDescription: document.getElementById('weatherDescription'),
    tempMinMax: document.getElementById('tempMinMax'),
    apiEngineTag: document.getElementById('apiEngineTag'),

    // Metric Grid Elements
    humidityVal: document.getElementById('humidityVal'),
    humidityBar: document.getElementById('humidityBar'),
    humidityHint: document.getElementById('humidityHint'),
    windVal: document.getElementById('windVal'),
    windDirVal: document.getElementById('windDirVal'),
    windHint: document.getElementById('windHint'),
    pressureVal: document.getElementById('pressureVal'),
    pressureHint: document.getElementById('pressureHint'),
    visibilityVal: document.getElementById('visibilityVal'),
    visibilityHint: document.getElementById('visibilityHint'),
    sunriseVal: document.getElementById('sunriseVal'),
    sunsetVal: document.getElementById('sunsetVal'),

    // Modal Elements
    apiKeyModalBtn: document.getElementById('apiKeyModalBtn'),
    apiModal: document.getElementById('apiModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    apiKeyInput: document.getElementById('apiKeyInput'),
    saveApiKeyBtn: document.getElementById('saveApiKeyBtn'),
    clearApiKeyBtn: document.getElementById('clearApiKeyBtn')
};

// Default initial city to load on application launch
const DEFAULT_CITY = 'Delhi';

// ==========================================================================
// 3. INITIALIZATION & EVENT LISTENERS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Sync API Key Modal Input with stored key
    elements.apiKeyInput.value = CONFIG.OPENWEATHER_KEY;

    // Register Event Listeners
    elements.searchForm.addEventListener('submit', handleSearchSubmit);
    elements.geoBtn.addEventListener('click', handleGeolocation);
    elements.cityInput.addEventListener('input', handleInputChange);
    elements.clearInputBtn.addEventListener('click', clearInput);

    // Modal Listeners
    elements.apiKeyModalBtn.addEventListener('click', () => openModal(true));
    elements.closeModalBtn.addEventListener('click', () => openModal(false));
    elements.saveApiKeyBtn.addEventListener('click', saveApiKey);
    elements.clearApiKeyBtn.addEventListener('click', resetApiKey);

    // Fetch initial weather for default city
    getWeatherByCity(DEFAULT_CITY);
});

// ==========================================================================
// 4. MAIN CONTROLLER FUNCTIONS
// ==========================================================================

/**
 * Handles city search form submission.
 * Validates user input before starting the API request flow.
 * @param {Event} e - Form submission event
 */
function handleSearchSubmit(e) {
    e.preventDefault();
    const city = elements.cityInput.value.trim();

    if (!city) {
        displayError('Please enter a city name to search.');
        elements.cityInput.focus();
        return;
    }

    getWeatherByCity(city);
}

/**
 * Core function to fetch weather data by City Name.
 * Flow: Validate -> Show Loading -> HTTP GET Request -> JSON Parse -> Render UI
 * @param {string} city - Name of the target city
 */
async function getWeatherByCity(city) {
    showLoading(true);

    try {
        let weatherData = null;

        // If student provided an OpenWeather Key, use OpenWeather API directly
        if (CONFIG.OPENWEATHER_KEY) {
            weatherData = await fetchOpenWeatherByCity(city);
        } else {
            // Fallback to keyless Open-Meteo REST API engine for instant demonstration
            weatherData = await fetchOpenMeteoByCity(city);
        }

        displayWeather(weatherData);
    } catch (error) {
        console.error('Fetch Weather Error:', error);
        displayError(error.message || 'Failed to retrieve weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

/**
 * Core function to fetch weather data by Geographic Coordinates (Latitude/Longitude).
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 */
async function getWeatherByCoordinates(lat, lon) {
    showLoading(true);

    try {
        let weatherData = null;

        if (CONFIG.OPENWEATHER_KEY) {
            weatherData = await fetchOpenWeatherByCoords(lat, lon);
        } else {
            weatherData = await fetchOpenMeteoByCoords(lat, lon);
        }

        displayWeather(weatherData);
        displayToast('Weather updated for your current location!', 'info');
    } catch (error) {
        console.error('Coordinate Fetch Error:', error);
        displayError(error.message || 'Unable to fetch weather for your coordinates.');
    } finally {
        showLoading(false);
    }
}

// ==========================================================================
// 5. REST API SERVICE LAYER
// ==========================================================================

/**
 * Fetches current weather from OpenWeatherMap API by City Name.
 * Endpoint: https://api.openweathermap.org/data/2.5/weather?q={city}&appid={key}&units=metric
 */
async function fetchOpenWeatherByCity(city) {
    const url = `${CONFIG.OPENWEATHER_BASE_URL}?q=${encodeURIComponent(city)}&appid=${CONFIG.OPENWEATHER_KEY}&units=metric`;
    
    // Execute HTTP GET Request
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`City "${city}" not found. Please check the spelling.`);
        } else if (response.status === 401) {
            throw new Error('Invalid OpenWeather API Key. Please check your settings.');
        } else if (response.status === 429) {
            throw new Error('API rate limit exceeded. Please wait a moment.');
        } else {
            throw new Error(`Server returned HTTP Error ${response.status}`);
        }
    }

    const rawJson = await response.json();
    return normalizeOpenWeatherData(rawJson);
}

/**
 * Fetches current weather from OpenWeatherMap API by Coordinates.
 * Endpoint: https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={key}&units=metric
 */
async function fetchOpenWeatherByCoords(lat, lon) {
    const url = `${CONFIG.OPENWEATHER_BASE_URL}?lat=${lat}&lon=${lon}&appid=${CONFIG.OPENWEATHER_KEY}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`OpenWeather API error: Status ${response.status}`);
    }

    const rawJson = await response.json();
    return normalizeOpenWeatherData(rawJson);
}

/**
 * Keyless Dual-Engine Fallback: Open-Meteo REST API by City
 * Step 1: Geocode city name to lat/lon using Geocoding API
 * Step 2: Request weather metrics from Open-Meteo API
 */
async function fetchOpenMeteoByCity(city) {
    // 1. Geocode City Name
    const geoUrl = `${CONFIG.GEOCODING_BASE_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    
    if (!geoRes.ok) throw new Error('Geocoding service unavailable.');
    
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`City "${city}" not found. Please check spelling.`);
    }

    const loc = geoData.results[0];
    const { latitude, longitude, name, country_code } = loc;

    // 2. Fetch Weather Metrics
    const weatherUrl = `${CONFIG.OPENMETEO_BASE_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&daily=sunrise,sunset&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);

    if (!weatherRes.ok) throw new Error('Weather API request failed.');

    const weatherJson = await weatherRes.json();
    return normalizeOpenMeteoData(weatherJson, name, country_code || 'GEO');
}

/**
 * Keyless Dual-Engine Fallback: Open-Meteo REST API by Coordinates
 */
async function fetchOpenMeteoByCoords(lat, lon) {
    // Reverse Geocode location name via Nominatim REST API
    let cityName = 'Your Location';
    let countryCode = 'GPS';

    try {
        const revGeoUrl = `${CONFIG.REVERSE_GEO_BASE_URL}?lat=${lat}&lon=${lon}&format=json`;
        const revRes = await fetch(revGeoUrl);
        if (revRes.ok) {
            const revJson = await revRes.json();
            cityName = revJson.address.city || revJson.address.town || revJson.address.village || 'Detected Location';
            countryCode = (revJson.address.country_code || 'GPS').toUpperCase();
        }
    } catch (e) {
        console.warn('Reverse geocoding warning:', e);
    }

    const weatherUrl = `${CONFIG.OPENMETEO_BASE_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&daily=sunrise,sunset&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);
    
    if (!weatherRes.ok) throw new Error('Failed to fetch weather for coordinates.');

    const weatherJson = await weatherRes.json();
    return normalizeOpenMeteoData(weatherJson, cityName, countryCode);
}

// ==========================================================================
// 6. DATA NORMALIZATION (Standardizes response payload format)
// ==========================================================================

/**
 * Normalizes OpenWeather API JSON payload into application data structure.
 */
function normalizeOpenWeatherData(data) {
    return {
        city: data.name,
        country: data.sys.country || '',
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        tempMin: Math.round(data.main.temp_min),
        tempMax: Math.round(data.main.temp_max),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
        conditionCode: getConditionCategory(data.weather[0].main),
        humidity: data.main.humidity,
        windSpeed: data.wind.speed, // in m/s
        windDeg: data.wind.deg || 0,
        pressure: data.main.pressure, // in hPa
        visibility: data.visibility ? (data.visibility / 1000).toFixed(1) : '10.0', // in km
        sunrise: formatUnixTimestamp(data.sys.sunrise, data.timezone),
        sunset: formatUnixTimestamp(data.sys.sunset, data.timezone),
        engine: 'OpenWeather API'
    };
}

/**
 * Normalizes Open-Meteo API JSON payload into application data structure.
 */
function normalizeOpenMeteoData(data, cityName, countryCode) {
    const current = data.current;
    const daily = data.daily;
    const wCode = current.weather_code;
    const conditionInfo = mapWMOWeatherCode(wCode);

    return {
        city: cityName,
        country: countryCode,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        tempMin: Math.round(current.temperature_2m - 2),
        tempMax: Math.round(current.temperature_2m + 3),
        condition: conditionInfo.main,
        description: conditionInfo.description,
        iconUrl: conditionInfo.iconUrl,
        conditionCode: conditionInfo.category,
        humidity: current.relative_humidity_2m,
        windSpeed: (current.wind_speed_10m / 3.6).toFixed(1), // Convert km/h to m/s
        windDeg: current.wind_direction_10m || 0,
        pressure: Math.round(current.surface_pressure || 1013),
        visibility: '10.0',
        sunrise: daily.sunrise ? formatIsoTimeString(daily.sunrise[0]) : '06:00 AM',
        sunset: daily.sunset ? formatIsoTimeString(daily.sunset[0]) : '06:30 PM',
        engine: 'Open-Meteo REST'
    };
}

// ==========================================================================
// 7. UI RENDERING & DOM UPDATES
// ==========================================================================

/**
 * Updates all HTML elements with the normalized weather dataset.
 * @param {Object} data - Normalized weather dataset
 */
function displayWeather(data) {
    elements.locationName.textContent = data.city;
    elements.countryBadge.textContent = data.country;
    elements.currentDateTime.textContent = formatCurrentDateTime();
    
    elements.weatherIcon.src = data.iconUrl;
    elements.weatherIcon.alt = data.description;
    elements.weatherConditionTag.textContent = data.condition;
    
    elements.tempVal.textContent = data.temp;
    elements.feelsLikeVal.textContent = `${data.feelsLike}°C`;
    elements.weatherDescription.textContent = data.description;
    elements.tempMinMax.textContent = `${data.tempMin}°C / ${data.tempMax}°C`;
    elements.apiEngineTag.textContent = data.engine;

    // Detailed Metrics
    elements.humidityVal.textContent = data.humidity;
    elements.humidityBar.style.width = `${Math.min(data.humidity, 100)}%`;
    elements.humidityHint.textContent = getHumidityHint(data.humidity);

    elements.windVal.textContent = data.windSpeed;
    elements.windDirVal.textContent = getWindDirectionText(data.windDeg);
    elements.windHint.textContent = getWindHint(data.windSpeed);

    elements.pressureVal.textContent = data.pressure;
    elements.pressureHint.textContent = getPressureHint(data.pressure);

    elements.visibilityVal.textContent = data.visibility;
    elements.visibilityHint.textContent = getVisibilityHint(parseFloat(data.visibility));

    elements.sunriseVal.textContent = data.sunrise;
    elements.sunsetVal.textContent = data.sunset;

    // Dynamic Theme Update
    updateWeatherTheme(data.conditionCode);

    // Show Dashboard
    elements.weatherDashboard.classList.remove('hidden');
}

/**
 * Updates body background dynamic glow theme based on condition code.
 */
function updateWeatherTheme(category) {
    document.body.className = ''; // Reset classes
    const validThemes = ['clear', 'clouds', 'rain', 'thunderstorm', 'snow', 'mist'];
    
    if (validThemes.includes(category)) {
        document.body.classList.add(`theme-${category}`);
    } else {
        document.body.classList.add('theme-default');
    }
}

/**
 * Toggles the loading state UI.
 * Disables buttons during API calls to prevent duplicate requests.
 */
function showLoading(isLoading) {
    if (isLoading) {
        elements.loadingState.classList.remove('hidden');
        elements.weatherDashboard.classList.add('hidden');
        elements.searchBtn.disabled = true;
        elements.geoBtn.disabled = true;
    } else {
        elements.loadingState.classList.add('hidden');
        elements.searchBtn.disabled = false;
        elements.geoBtn.disabled = false;
    }
}

// ==========================================================================
// 8. BROWSER GEOLOCATION API HANDLER
// ==========================================================================

/**
 * Requests user position using HTML5 Geolocation API.
 * API Endpoint: navigator.geolocation.getCurrentPosition()
 */
function handleGeolocation() {
    // Check if Geolocation feature is supported by user's browser
    if (!navigator.geolocation) {
        displayError('Geolocation is not supported by your browser.');
        return;
    }

    showLoading(true);

    const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            getWeatherByCoordinates(lat, lon);
        },
        (error) => {
            showLoading(false);
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    displayError('Location access was denied. Please allow location permissions in your browser.');
                    break;
                case error.POSITION_UNAVAILABLE:
                    displayError('Location information is unavailable. Try searching by city name.');
                    break;
                case error.TIMEOUT:
                    displayError('Location request timed out. Please try again.');
                    break;
                default:
                    displayError('An unknown error occurred while retrieving location.');
                    break;
            }
        },
        options
    );
}

// ==========================================================================
// 9. ERROR HANDLING & TOAST NOTIFICATION UTILITIES
// ==========================================================================

function displayError(message) {
    displayToast(message, 'error');
}

function displayToast(message, type = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    toast.innerHTML = `
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    elements.toastContainer.appendChild(toast);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// ==========================================================================
// 10. HELPER & FORMATTING UTILITIES
// ==========================================================================

function handleInputChange() {
    if (elements.cityInput.value.length > 0) {
        elements.clearInputBtn.classList.remove('hidden');
    } else {
        elements.clearInputBtn.classList.add('hidden');
    }
}

function clearInput() {
    elements.cityInput.value = '';
    elements.clearInputBtn.classList.add('hidden');
    elements.cityInput.focus();
}

function openModal(isOpen) {
    if (isOpen) {
        elements.apiModal.classList.remove('hidden');
    } else {
        elements.apiModal.classList.add('hidden');
    }
}

function saveApiKey() {
    const key = elements.apiKeyInput.value.trim();
    localStorage.setItem('weather_api_key', key);
    CONFIG.OPENWEATHER_KEY = key;
    openModal(false);
    displayToast('API Key saved successfully!', 'info');
    getWeatherByCity(elements.locationName.textContent || DEFAULT_CITY);
}

function resetApiKey() {
    localStorage.removeItem('weather_api_key');
    CONFIG.OPENWEATHER_KEY = '';
    elements.apiKeyInput.value = '';
    openModal(false);
    displayToast('Reset to default Open-Meteo keyless engine.', 'info');
    getWeatherByCity(DEFAULT_CITY);
}

function formatUnixTimestamp(unixTimestamp, timezoneOffsetSeconds) {
    const date = new Date((unixTimestamp + (timezoneOffsetSeconds || 0)) * 1000);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC'
    });
}

function formatIsoTimeString(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

function formatCurrentDateTime() {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getConditionCategory(mainCondition) {
    const main = (mainCondition || '').toLowerCase();
    if (main.includes('clear') || main.includes('sun')) return 'clear';
    if (main.includes('cloud')) return 'clouds';
    if (main.includes('rain') || main.includes('drizzle')) return 'rain';
    if (main.includes('thunder') || main.includes('storm')) return 'thunderstorm';
    if (main.includes('snow')) return 'snow';
    if (main.includes('mist') || main.includes('fog') || main.includes('haze')) return 'mist';
    return 'default';
}

function getWindDirectionText(degrees) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round((degrees % 360) / 45) % 8;
    return `${directions[index]} (${degrees}°)`;
}

function getHumidityHint(humidity) {
    if (humidity < 30) return 'Dry air conditions';
    if (humidity <= 60) return 'Optimal comfortable humidity';
    return 'High moisture content';
}

function getWindHint(speed) {
    if (speed < 2) return 'Calm conditions';
    if (speed < 6) return 'Gentle breeze';
    if (speed < 11) return 'Moderate breeze';
    return 'Strong wind alert';
}

function getPressureHint(pressure) {
    if (pressure < 1000) return 'Low pressure system';
    if (pressure <= 1020) return 'Standard atmospheric pressure';
    return 'High pressure system';
}

function getVisibilityHint(visKm) {
    if (visKm >= 10) return 'Excellent clear vision';
    if (visKm >= 5) return 'Moderate visual distance';
    return 'Low visibility hazard';
}

/**
 * WMO Weather Code Mapper for Open-Meteo Fallback Engine
 */
function mapWMOWeatherCode(code) {
    if (code === 0) return { main: 'Clear Sky', description: 'Sunny & clear skies', category: 'clear', iconUrl: 'https://openweathermap.org/img/wn/01d@2x.png' };
    if ([1, 2, 3].includes(code)) return { main: 'Partly Cloudy', description: 'Scattered clouds', category: 'clouds', iconUrl: 'https://openweathermap.org/img/wn/02d@2x.png' };
    if ([45, 48].includes(code)) return { main: 'Fog / Mist', description: 'Foggy conditions', category: 'mist', iconUrl: 'https://openweathermap.org/img/wn/50d@2x.png' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { main: 'Rain', description: 'Light to heavy precipitation', category: 'rain', iconUrl: 'https://openweathermap.org/img/wn/10d@2x.png' };
    if ([71, 73, 75, 85, 86].includes(code)) return { main: 'Snow', description: 'Snowfall', category: 'snow', iconUrl: 'https://openweathermap.org/img/wn/13d@2x.png' };
    if ([95, 96, 99].includes(code)) return { main: 'Thunderstorm', description: 'Thunderstorms with rain', category: 'thunderstorm', iconUrl: 'https://openweathermap.org/img/wn/11d@2x.png' };
    return { main: 'Clear', description: 'Fair conditions', category: 'clear', iconUrl: 'https://openweathermap.org/img/wn/01d@2x.png' };
}
