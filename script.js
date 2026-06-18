// ===============================
// Weather Dashboard Pro - Part 1
// ===============================

const apiKey = "ebc76af80cd28c2fb7008c3aa11536fa"; // Replace with your OpenWeather API Key

// Elements
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const refreshBtn = document.getElementById("refreshBtn");
const themeBtn = document.getElementById("themeBtn");

const loader = document.getElementById("loader");
const weatherCard = document.getElementById("weatherCard");
const error = document.getElementById("error");

let lastCity = "";

// ===============================
// Search Weather
// ===============================

async function getWeather(city) {

    loader.style.display = "block";
    weatherCard.style.display = "none";
    error.innerHTML = "";

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        if (response.status === 404)
            throw new Error("City not found!");

        if (response.status === 401)
            throw new Error("Invalid API Key!");

        if (!response.ok)
            throw new Error("Something went wrong!");

        const data = await response.json();

        lastCity = data.name;

saveHistory(lastCity);

displayWeather(data);

getForecast(city);

    } catch (err) {

        error.innerHTML = err.message;

    }

    loader.style.display = "none";

}

// ===============================
// Display Weather
// ===============================

function displayWeather(data) {

    document.getElementById("cityName").innerHTML =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("description").innerHTML =
        data.weather[0].description;

    document.getElementById("temp").innerHTML =
        `${Math.round(data.main.temp)} °C`;

    document.getElementById("feels").innerHTML =
        `${Math.round(data.main.feels_like)} °C`;

    document.getElementById("humidity").innerHTML =
        `${data.main.humidity}%`;

    document.getElementById("wind").innerHTML =
        `${data.wind.speed} m/s`;

    document.getElementById("pressure").innerHTML =
        `${data.main.pressure} hPa`;

    document.getElementById("visibility").innerHTML =
        `${data.visibility / 1000} km`;

    document.getElementById("icon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    document.getElementById("sunrise").innerHTML =
        new Date(data.sys.sunrise * 1000).toLocaleTimeString();

    document.getElementById("sunset").innerHTML =
        new Date(data.sys.sunset * 1000).toLocaleTimeString();

    updateDateTime();

    weatherCard.style.display = "block";

    changeBackground(data.weather[0].main);

}

// ===============================
// Date & Time
// ===============================

function updateDateTime() {

    const now = new Date();

    document.getElementById("date").innerHTML =
        now.toDateString();

    document.getElementById("time").innerHTML =
        now.toLocaleTimeString();

}

setInterval(updateDateTime, 1000);

// ===============================
// Dynamic Background
// ===============================

function changeBackground(weather) {

    switch (weather) {

        case "Clear":
            document.body.style.background =
                "linear-gradient(135deg,#56ccf2,#2f80ed)";
            break;

        case "Clouds":
            document.body.style.background =
                "linear-gradient(135deg,#bdc3c7,#2c3e50)";
            break;

        case "Rain":
            document.body.style.background =
                "linear-gradient(135deg,#4b79a1,#283e51)";
            break;

        case "Snow":
            document.body.style.background =
                "linear-gradient(135deg,#E6DADA,#274046)";
            break;

        case "Thunderstorm":
            document.body.style.background =
                "linear-gradient(135deg,#232526,#414345)";
            break;

        default:
            document.body.style.background =
                "linear-gradient(135deg,#4facfe,#00c6fb)";
    }

}

// ===============================
// Search Button
// ===============================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city !== "") {

        getWeather(city);

    }

});

// ===============================
// Enter Key Search
// ===============================

cityInput.addEventListener("keypress", (event) => {

    if (event.key === "Enter") {

        searchBtn.click();

    }

});
// ===============================
// My Location Weather
// ===============================

locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    loader.style.display = "block";
    error.innerHTML = "";

    navigator.geolocation.getCurrentPosition(async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {

            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
            );

            if (!response.ok) {
                throw new Error("Unable to fetch your location weather.");
            }

            const data = await response.json();

            lastCity = data.name;

            saveHistory(lastCity);

            displayWeather(data);

            getForecast(data.name);

        }

        catch (err) {

            error.innerHTML = err.message;

        }

        loader.style.display = "none";

    },

    () => {

        loader.style.display = "none";
        error.innerHTML = "Location permission denied.";

    });

});

// ===============================
// Refresh Weather
// ===============================

refreshBtn.addEventListener("click", () => {

    if (lastCity !== "") {

        getWeather(lastCity);

    }

});

// ===============================
// Dark Mode
// ===============================

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        themeBtn.innerHTML = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");

    }

    else {

        themeBtn.innerHTML = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");

    }

});

// Load saved theme

if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark-mode");
    themeBtn.innerHTML = "☀️ Light Mode";

}

// ===============================
// Search History
// ===============================

const historyDiv = document.getElementById("history");

function saveHistory(city) {

    let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

    history = history.filter(item => item !== city);

    history.unshift(city);

    if (history.length > 5) {

        history.pop();

    }

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(history)
    );

    showHistory();

}

function showHistory() {

    const history =
        JSON.parse(localStorage.getItem("weatherHistory")) || [];

    historyDiv.innerHTML = "";

    history.forEach(city => {

        const btn = document.createElement("button");

        btn.innerHTML = city;

        btn.onclick = () => {

            cityInput.value = city;
            getWeather(city);

        };

        historyDiv.appendChild(btn);

    });

}

// ===============================
// Update Search History
// ===============================

// Add this inside getWeather() after:
// lastCity = data.name;

//
// saveHistory(lastCity);
//
// (Only once, immediately after
// lastCity = data.name;)
//

// ===============================
// Load Search History on Startup
// ===============================

showHistory();
// ===============================
// 5-Day Weather Forecast
// ===============================

async function getForecast(city) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!response.ok) return;

        const data = await response.json();

        const forecastCards =
            document.getElementById("forecastCards");

        forecastCards.innerHTML = "";

        const dailyData = [];

        data.list.forEach(item => {

            if (item.dt_txt.includes("12:00:00")) {

                dailyData.push(item);

            }

        });

        dailyData.slice(0,5).forEach(day => {

            const card = document.createElement("div");

            card.className = "forecast-card";

            card.innerHTML = `

                <h4>${new Date(day.dt_txt).toLocaleDateString("en-US",{weekday:"short"})}</h4>

                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

                <p>${Math.round(day.main.temp)} °C</p>

                <p>${day.weather[0].main}</p>

            `;

            forecastCards.appendChild(card);

        });

    }

    catch (err) {

        console.log(err);

    }

}