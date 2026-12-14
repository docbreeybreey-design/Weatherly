/* =========================================================
   WEATHERLY
   WEATHER INTELLIGENCE DASHBOARD
   Real weather data powered by Open-Meteo
========================================================= */


/* =========================================================
   1. HTML ELEMENTS
========================================================= */

const $ = selector => document.querySelector(selector);

const elements = {
    currentDate: $("#currentDate"),
    sidebarCity: $("#sidebarCity"),
    sidebarCountry: $("#sidebarCountry"),

    searchForm: $("#searchForm"),
    citySearch: $("#citySearch"),
    searchMessage: $("#searchMessage"),
    currentLocationBtn: $("#currentLocationBtn"),

    currentCity: $("#currentCity"),
    localTime: $("#localTime"),
    currentTemperature: $("#currentTemperature"),
    weatherDescription: $("#weatherDescription"),
    feelsLike: $("#feelsLike"),
    sunrise: $("#sunrise"),
    sunset: $("#sunset"),
    visualCondition: $("#visualCondition"),

    humidityValue: $("#humidityValue"),
    windValue: $("#windValue"),
    precipitationValue: $("#precipitationValue"),
    uvValue: $("#uvValue"),
    uvDescription: $("#uvDescription"),

    forecastGrid: $("#forecastGrid"),
    hourlyForecast: $("#hourlyForecast"),

    nearbyCitiesGrid: $("#nearbyCitiesGrid"),
    viewAllCitiesBtn: $("#viewAllCitiesBtn"),

    themeToggle: $("#themeToggle")
};


/* =========================================================
   2. API CONFIGURATION
========================================================= */

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

const ARCHIVE_API =
    "https://archive-api.open-meteo.com/v1/archive";


/* =========================================================
   3. KENYAN LOCATIONS
   25 LOCATIONS REPRESENTING 25 COUNTIES
========================================================= */

const nearbyCities = [

    { name: "Nairobi", county: "Nairobi" },

    { name: "Mombasa", county: "Mombasa" },

    { name: "Kisumu", county: "Kisumu" },

    { name: "Nakuru", county: "Nakuru" },

    { name: "Eldoret", county: "Uasin Gishu" },

    { name: "Thika", county: "Kiambu" },

    { name: "Nyeri", county: "Nyeri" },

    { name: "Naivasha", county: "Nakuru" },

    { name: "Malindi", county: "Kilifi" },

    { name: "Machakos", county: "Machakos" },

    { name: "Kakamega", county: "Kakamega" },

    { name: "Garissa", county: "Garissa" },

    { name: "Kitale", county: "Trans Nzoia" },

    { name: "Kericho", county: "Kericho" },

    { name: "Embu", county: "Embu" },

    { name: "Meru", county: "Meru" },

    { name: "Nanyuki", county: "Laikipia" },

    { name: "Isiolo", county: "Isiolo" },

    { name: "Marsabit", county: "Marsabit" },

    { name: "Lodwar", county: "Turkana" },

    { name: "Wajir", county: "Wajir" },

    { name: "Mandera", county: "Mandera" },

    { name: "Bungoma", county: "Bungoma" },

    { name: "Busia", county: "Busia" },

    { name: "Homa Bay", county: "Homa Bay" }

];


/* =========================================================
   4. APPLICATION STATE
========================================================= */

let currentLocation = {
    name: "Nairobi",
    country: "Kenya",
    latitude: -1.2864,
    longitude: 36.8172
};

let currentWeatherData = null;

let rainChart = null;

let temperatureChart = null;

let showingAllCities = false;

const cityWeatherCache = new Map();


/* =========================================================
   5. WEATHER CONDITIONS
========================================================= */

function getWeatherInfo(code) {

    const conditions = {

        0: {
            description: "Clear sky",
            icon: "fa-sun"
        },

        1: {
            description: "Mainly clear",
            icon: "fa-sun"
        },

        2: {
            description: "Partly cloudy",
            icon: "fa-cloud-sun"
        },

        3: {
            description: "Overcast",
            icon: "fa-cloud"
        },

        45: {
            description: "Foggy",
            icon: "fa-smog"
        },

        48: {
            description: "Depositing rime fog",
            icon: "fa-smog"
        },

        51: {
            description: "Light drizzle",
            icon: "fa-cloud-rain"
        },

        53: {
            description: "Moderate drizzle",
            icon: "fa-cloud-rain"
        },

        55: {
            description: "Dense drizzle",
            icon: "fa-cloud-showers-heavy"
        },

        61: {
            description: "Slight rain",
            icon: "fa-cloud-rain"
        },

        63: {
            description: "Moderate rain",
            icon: "fa-cloud-showers-heavy"
        },

        65: {
            description: "Heavy rain",
            icon: "fa-cloud-showers-heavy"
        },

        71: {
            description: "Slight snowfall",
            icon: "fa-snowflake"
        },

        73: {
            description: "Moderate snowfall",
            icon: "fa-snowflake"
        },

        75: {
            description: "Heavy snowfall",
            icon: "fa-snowflake"
        },

        80: {
            description: "Rain showers",
            icon: "fa-cloud-showers-heavy"
        },

        81: {
            description: "Moderate rain showers",
            icon: "fa-cloud-showers-heavy"
        },

        82: {
            description: "Heavy rain showers",
            icon: "fa-cloud-showers-heavy"
        },

        95: {
            description: "Thunderstorm",
            icon: "fa-cloud-bolt"
        },

        96: {
            description: "Thunderstorm with hail",
            icon: "fa-cloud-bolt"
        },

        99: {
            description: "Severe thunderstorm",
            icon: "fa-cloud-bolt"
        }

    };

    return conditions[code] || {
        description: "Weather unavailable",
        icon: "fa-cloud"
    };

}


/* =========================================================
   6. DATE AND TIME
========================================================= */

function updateDate() {

    const now = new Date();

    elements.currentDate.textContent =
        now.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


function updateLocalTime(timezone) {

    try {

        const time = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZone: timezone
        }).format(new Date());

        elements.localTime.textContent =
            `Local time: ${time}`;

    } catch (error) {

        elements.localTime.textContent =
            "Local time unavailable";

    }

}


function formatTime(dateString) {

    if (!dateString) return "--:--";

    return dateString.slice(-5);

}


/* =========================================================
   7. CITY GEOCODING
   FIND REAL COORDINATES FOR EACH CITY
========================================================= */

async function getCityCoordinates(cityName) {

    const url = new URL(GEOCODING_API);

    url.searchParams.set("name", cityName);

    url.searchParams.set("count", "10");

    url.searchParams.set("language", "en");

    url.searchParams.set("format", "json");

    url.searchParams.set("countryCode", "KE");

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error("Unable to find city coordinates.");

    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {

        throw new Error(`${cityName} could not be located.`);

    }

    const result = data.results.find(
        location => location.country_code === "KE"
    ) || data.results[0];

    return {

        name: result.name,

        country: result.country || "Kenya",

        latitude: result.latitude,

        longitude: result.longitude

    };

}


/* =========================================================
   8. CITY SEARCH
========================================================= */

async function searchCity(cityName) {

    if (!cityName.trim()) return;

    elements.searchMessage.textContent =
        "Searching for city...";

    try {

        const url = new URL(GEOCODING_API);

        url.searchParams.set("name", cityName);

        url.searchParams.set("count", "10");

        url.searchParams.set("language", "en");

        url.searchParams.set("format", "json");

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error("City search failed.");

        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {

            throw new Error("City not found. Try another city.");

        }

        const city = data.results[0];

        const selectedCity = {

            name: city.name,

            country: city.country || "Unknown country",

            latitude: city.latitude,

            longitude: city.longitude

        };

        await loadWeather(selectedCity);

    } catch (error) {

        elements.searchMessage.textContent =
            error.message;

    }

}


elements.searchForm.addEventListener("submit", event => {

    event.preventDefault();

    searchCity(elements.citySearch.value);

});


/* =========================================================
   9. FETCH WEATHER DATA
========================================================= */

async function fetchWeather(latitude, longitude) {

    const parameters = new URLSearchParams({

        latitude,

        longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "wind_speed_10m",
            "uv_index",
            "weather_code",
            "is_day"
        ].join(","),

        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset"
        ].join(","),

        forecast_days: 7,

        timezone: "auto",

        temperature_unit: "celsius",

        wind_speed_unit: "kmh"

    });

    const response = await fetch(
        `${WEATHER_API}?${parameters}`
    );

    if (!response.ok) {

        throw new Error("Unable to retrieve weather information.");

    }

    return await response.json();

}


/* =========================================================
   10. LOAD MAIN WEATHER
========================================================= */

async function loadWeather(city) {

    elements.searchMessage.textContent =
        "Loading weather data...";

    try {

        const data = await fetchWeather(
            city.latitude,
            city.longitude
        );

        currentLocation = city;

        currentWeatherData = data;

        elements.searchMessage.textContent = "";

        elements.sidebarCity.textContent = city.name;

        elements.sidebarCountry.textContent = city.country;

        elements.currentCity.textContent =
            `${city.name}, ${city.country}`;

        updateLocalTime(data.timezone);

        displayCurrentWeather(data);

        displayWeatherDetails(data);

        displayWeeklyForecast(data);

        displayHourlyForecast(data);

        await Promise.all([

            displayRainChart(data),

            displayTemperatureChart(city)

        ]);

    } catch (error) {

        elements.searchMessage.textContent =
            error.message;

        console.error("Weather loading error:", error);

    }

}


/* =========================================================
   11. CURRENT WEATHER
========================================================= */

function displayCurrentWeather(data) {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code
    );

    elements.currentTemperature.textContent =
        `${Math.round(current.temperature_2m)}°`;

    elements.weatherDescription.textContent =
        weather.description;

    elements.feelsLike.textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°C`;

    elements.sunrise.textContent =
        `Sunrise ${formatTime(data.daily.sunrise[0])}`;

    elements.sunset.textContent =
        `Sunset ${formatTime(data.daily.sunset[0])}`;

    elements.visualCondition.textContent =
        weather.description.toUpperCase();

    const sun = $(".weather-sun");

    const cloud = $(".weather-cloud");

    if (sun) {

        sun.style.display =
            current.is_day === 1 &&
            weather.icon.includes("sun")
                ? "block"
                : "none";

    }

    if (cloud) {

        cloud.className =
            `fa-solid ${weather.icon} weather-cloud`;

    }

}


/* =========================================================
   12. WEATHER DETAILS
========================================================= */

function displayWeatherDetails(data) {

    const current = data.current;

    elements.humidityValue.textContent =
        `${current.relative_humidity_2m}%`;

    elements.windValue.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    elements.precipitationValue.textContent =
        `${current.precipitation} mm`;

    const uv = current.uv_index;

    elements.uvValue.textContent =
        Number(uv).toFixed(1);

    if (uv <= 2) {

        elements.uvDescription.textContent = "Low UV";

    } else if (uv <= 5) {

        elements.uvDescription.textContent = "Moderate UV";

    } else if (uv <= 7) {

        elements.uvDescription.textContent = "High UV";

    } else if (uv <= 10) {

        elements.uvDescription.textContent = "Very high UV";

    } else {

        elements.uvDescription.textContent = "Extreme UV";

    }

}


/* =========================================================
   13. SEVEN-DAY FORECAST
========================================================= */

function displayWeeklyForecast(data) {

    const daily = data.daily;

    elements.forecastGrid.innerHTML = "";

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const dayName = new Date(
            `${date}T12:00:00`
        ).toLocaleDateString("en-US", {
            weekday: "long"
        });

        const displayDay =
            index === 0
                ? "Today"
                : index === 1
                    ? "Tomorrow"
                    : dayName;

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `

            <span class="forecast-day">
                ${displayDay}
            </span>

            <i class="fa-solid ${weather.icon} forecast-weather-icon"></i>

            <h3>${Math.round(daily.temperature_2m_max[index])}°</h3>

            <p>${weather.description}</p>

            <div class="forecast-temperatures">

                <span>
                    ${Math.round(daily.temperature_2m_min[index])}°
                </span>

                <span>
                    ${Math.round(daily.temperature_2m_max[index])}°
                </span>

            </div>

        `;

        elements.forecastGrid.appendChild(card);

    });

}


/* =========================================================
   14. HOURLY FORECAST
========================================================= */

function displayHourlyForecast(data) {

    const hourly = data.hourly;

    elements.hourlyForecast.innerHTML = "";

    const currentTime = data.current.time;

    const startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    const start = startIndex === -1 ? 0 : startIndex;

    for (
        let index = start;
        index < Math.min(start + 24, hourly.time.length);
        index++
    ) {

        const weather = getWeatherInfo(
            hourly.weather_code[index]
        );

        const time = hourly.time[index];

        const card = document.createElement("div");

        card.className = "hourly-card";

        card.innerHTML = `

            <span>${time.slice(11, 16)}</span>

            <i class="fa-solid ${weather.icon}"></i>

            <h4>
                ${Math.round(hourly.temperature_2m[index])}°
            </h4>

            <small>
                ${hourly.precipitation_probability[index] ?? "--"}% rain
            </small>

        `;

        elements.hourlyForecast.appendChild(card);

    }

}


/* =========================================================
   15. RAIN PROBABILITY CHART
========================================================= */

async function displayRainChart(data) {

    const hourly = data.hourly;

    const currentTime = data.current.time;

    const startIndex = hourly.time.findIndex(
        time => time >= currentTime
    );

    const start = startIndex === -1 ? 0 : startIndex;

    const labels = [];

    const probabilities = [];

    for (
        let index = start;
        index < Math.min(start + 12, hourly.time.length);
        index++
    ) {

        labels.push(
            hourly.time[index].slice(11, 16)
        );

        probabilities.push(
            hourly.precipitation_probability[index] ?? 0
        );

    }

    const canvas = $("#rainChart");

    if (!canvas) return;

    if (rainChart) {

        rainChart.destroy();

    }

    rainChart = new Chart(canvas, {

        type: "line",

        data: {

            labels,

            datasets: [{

                label: "Chance of rain (%)",

                data: probabilities,

                borderWidth: 3,

                tension: 0.4,

                fill: true,

                backgroundColor: "rgba(91, 156, 255, 0.12)",

                borderColor: "#6b9cff",

                pointRadius: 3,

                pointBackgroundColor: "#6b9cff"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    max: 100,

                    ticks: {

                        callback: value => `${value}%`

                    }

                },

                x: {

                    grid: {
                        display: false
                    }

                }

            }

        }

    });

}


/* =========================================================
   16. MONTHLY TEMPERATURE CHART
   HISTORICAL WEATHER DATA
========================================================= */

async function displayTemperatureChart(city) {

    const canvas = $("#temperatureChart");

    if (!canvas) return;

    const endDate = new Date();

    endDate.setDate(endDate.getDate() - 5);

    const startDate = new Date(endDate);

    startDate.setMonth(
        startDate.getMonth() - 11
    );

    const formatDate = date =>
        date.toISOString().slice(0, 10);

    const parameters = new URLSearchParams({

        latitude: city.latitude,

        longitude: city.longitude,

        start_date: formatDate(startDate),

        end_date: formatDate(endDate),

        daily: "temperature_2m_mean",

        timezone: "auto"

    });

    try {

        const response = await fetch(
            `${ARCHIVE_API}?${parameters}`
        );

        if (!response.ok) {

            throw new Error("Historical weather data unavailable.");

        }

        const data = await response.json();

        const monthlyValues = {};

        data.daily.time.forEach((date, index) => {

            const month = date.slice(0, 7);

            const value =
                data.daily.temperature_2m_mean[index];

            if (value === null) return;

            if (!monthlyValues[month]) {

                monthlyValues[month] = {
                    total: 0,
                    count: 0
                };

            }

            monthlyValues[month].total += value;

            monthlyValues[month].count++;

        });

        const months = Object.keys(monthlyValues).sort();

        const labels = months.map(month => {

            const date = new Date(
                `${month}-01T12:00:00`
            );

            return date.toLocaleDateString("en-US", {
                month: "short",
                year: "2-digit"
            });

        });

        const temperatures = months.map(month => {

            const item = monthlyValues[month];

            return Number(
                (item.total / item.count).toFixed(1)
            );

        });

        if (temperatureChart) {

            temperatureChart.destroy();

        }

        temperatureChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels,

                datasets: [{

                    label: "Average temperature (°C)",

                    data: temperatures,

                    backgroundColor: "rgba(151, 110, 255, 0.7)",

                    borderRadius: 7

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    y: {

                        ticks: {

                            callback: value => `${value}°C`

                        }

                    },

                    x: {

                        grid: {
                            display: false
                        }

                    }

                }

            }

        });

    } catch (error) {

        console.error(
            "Monthly temperature chart:",
            error
        );

    }

}


/* =========================================================
   17. FETCH WEATHER FOR NEARBY CITIES
========================================================= */

async function getNearbyCityWeather(city) {

    if (cityWeatherCache.has(city.name)) {

        return cityWeatherCache.get(city.name);

    }

    const coordinates = await getCityCoordinates(
        city.name
    );

    const weather = await fetchWeather(
        coordinates.latitude,
        coordinates.longitude
    );

    const result = {
        ...city,
        coordinates,
        weather
    };

    cityWeatherCache.set(city.name, result);

    return result;

}


/* =========================================================
   18. DISPLAY NEARBY CITY CARDS
========================================================= */

async function loadNearbyCities() {

    elements.nearbyCitiesGrid.innerHTML = "";

    const citiesToDisplay = showingAllCities
        ? nearbyCities
        : nearbyCities.slice(0, 4);

    const loadingMessage = document.createElement("p");

    loadingMessage.className = "loading-state";

    loadingMessage.textContent =
        "Loading real weather data for Kenyan cities...";

    elements.nearbyCitiesGrid.appendChild(
        loadingMessage
    );

    const results = await Promise.allSettled(

        citiesToDisplay.map(city =>
            getNearbyCityWeather(city)
        )

    );

    elements.nearbyCitiesGrid.innerHTML = "";

    results.forEach((result, index) => {

        const city = citiesToDisplay[index];

        const card = document.createElement("div");

        card.className = "city-card";

        if (result.status === "fulfilled") {

            const data = result.value.weather;

            const current = data.current;

            const weather = getWeatherInfo(
                current.weather_code
            );

            card.innerHTML = `

                <div class="city-card-info">

                    <span>${city.county} County</span>

                    <h3>${city.name}</h3>

                </div>

                <i class="fa-solid ${weather.icon} city-weather-icon"></i>

                <h2>
                    ${Math.round(current.temperature_2m)}°
                </h2>

                <p>${weather.description}</p>

            `;

            card.addEventListener("click", () => {

                loadWeather(result.value.coordinates);

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            });

            card.setAttribute("role", "button");

            card.setAttribute("tabindex", "0");

            card.setAttribute(
                "aria-label",
                `View weather in ${city.name}`
            );

            card.addEventListener("keydown", event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    loadWeather(result.value.coordinates);

                    window.scrollTo({
                        top: 0,
                        behavior: "smooth"
                    });

                }

            });

        } else {

            card.innerHTML = `

                <div class="city-card-info">

                    <span>${city.county} County</span>

                    <h3>${city.name}</h3>

                </div>

                <i class="fa-solid fa-cloud city-weather-icon"></i>

                <h2>--°</h2>

                <p>Weather unavailable</p>

            `;

        }

        elements.nearbyCitiesGrid.appendChild(card);

    });

}


/* =========================================================
   19. VIEW ALL CITIES
========================================================= */

elements.viewAllCitiesBtn.addEventListener(
    "click",
    async () => {

        showingAllCities = !showingAllCities;

        if (showingAllCities) {

            elements.viewAllCitiesBtn.innerHTML = `
                Show less
                <i class="fa-solid fa-arrow-up"></i>
            `;

        } else {

            elements.viewAllCitiesBtn.innerHTML = `
                View all
                <i class="fa-solid fa-arrow-right"></i>
            `;

        }

        await loadNearbyCities();

    }
);


/* =========================================================
   20. CURRENT LOCATION
========================================================= */

elements.currentLocationBtn.addEventListener(
    "click",
    () => {

        if (!navigator.geolocation) {

            elements.searchMessage.textContent =
                "Your browser does not support location detection.";

            return;

        }

        elements.searchMessage.textContent =
            "Finding your location...";

        navigator.geolocation.getCurrentPosition(

            async position => {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;

                try {

                    const parameters = new URLSearchParams({

                        latitude,

                        longitude,

                        current: "temperature_2m",

                        timezone: "auto"

                    });

                    const response = await fetch(
                        `${WEATHER_API}?${parameters}`
                    );

                    if (!response.ok) {

                        throw new Error("Unable to retrieve your location weather.");

                    }

                    const data = await response.json();

                    const city = {

                        name: "Your location",

                        country: "Current location",

                        latitude,

                        longitude

                    };

                    await loadWeather(city);

                } catch (error) {

                    elements.searchMessage.textContent =
                        error.message;

                }

            },

            error => {

                elements.searchMessage.textContent =
                    "Location access unavailable. Check your browser permissions.";

            },

            {
                enableHighAccuracy: true,
                timeout: 10000
            }

        );

    }
);


/* =========================================================
   21. DARK AND LIGHT MODE
========================================================= */

function initializeTheme() {

    const savedTheme =
        localStorage.getItem("weatherlyTheme");

    if (savedTheme === "light") {

        document.body.classList.add("light-mode");

        updateThemeIcon(true);

    } else {

        updateThemeIcon(false);

    }

}


function updateThemeIcon(isLight) {

    elements.themeToggle.innerHTML = isLight
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';

}


elements.themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    const isLight =
        document.body.classList.contains("light-mode");

    localStorage.setItem(
        "weatherlyTheme",
        isLight ? "light" : "dark"
    );

    updateThemeIcon(isLight);

});


/* =========================================================
   22. INITIALIZE WEATHERLY
========================================================= */

async function initializeWeatherly() {

    updateDate();

    initializeTheme();

    await loadWeather(currentLocation);

    await loadNearbyCities();

}


// Start application

initializeWeatherly();