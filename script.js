// ========================================
// Animate On Scroll (AOS)
// ========================================
AOS.init();

// ========================================
// Navbar ganti warna saat scroll
// ========================================
const navbar = document.getElementsByTagName("nav")[0];
window.addEventListener("scroll", function () {
  console.log(window.scrollY);
  if (window.scrollY > 1) {
    navbar.classList.replace("bg-transparent", "nav-color");
  } else if (this.window.scrollY <= 0) {
    navbar.classList.replace("nav-color", "bg-transparent");
  }
});

// ========================================
// Scrollspy
// ========================================
document.addEventListener("DOMContentLoaded", function () {
  const sections = document.querySelectorAll(".section");
  const navLinks = document.querySelectorAll(".nav-link");

  function activateNavLink() {
    let currentSection = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 200;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    // Update class "active" pada navbar
    navLinks.forEach((link) => {
      link.classList.remove("active-scroll");
      if (link.getAttribute("href").substring(1) === currentSection) {
        link.classList.add("active-scroll");
      }
    });
  }

  window.addEventListener("scroll", activateNavLink);
});

// ========================================
// Swiper
// ========================================
const forecastSwiper = new Swiper(".forecast-swiper", {
  slidesPerView: 6,
  spaceBetween: 20,
  loop: false,
  grabCursor: true,

  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    480: {
      slidesPerView: 2,
    },
    768: {
      slidesPerView: 3,
    },
    992: {
      slidesPerView: 4,
    },
    1200: {
      slidesPerView: 6,
    },
  },

  pagination: false,
  navigation: false,
  scrollbar: false,
});

// ========================================
// WEATHER APP - OPENWEATHERMAP API
// ========================================

// Ganti dengan API key kamu
const API_KEY = "6f9c83d259b673d612746a468e9f2591";
const DEFAULT_CITY = "Sidoarjo";

// API Endpoints
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const GEO_URL = "https://api.openweathermap.org/geo/1.0";

// ========================================
// FETCH WEATHER DATA
// ========================================
async function getWeatherData(city = DEFAULT_CITY) {
  try {
    showLoading();

    // 1. Get coordinates from city name
    const geoResponse = await fetch(
      `${GEO_URL}/direct?q=${city}&limit=1&appid=${API_KEY}`
    );
    const geoData = await geoResponse.json();

    if (!geoData || geoData.length === 0) {
      showError("City not found!");
      hideLoading();
      return;
    }

    const { lat, lon, name, country } = geoData[0];

    // 2. Get current weather
    const currentResponse = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const currentData = await currentResponse.json();

    // 3. Get 5 day forecast (3 hour intervals)
    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const forecastData = await forecastResponse.json();

    // 4. Get UV Index & Air Quality
    const uvResponse = await fetch(
      `${BASE_URL}/uvi?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );
    const uvData = await uvResponse.json();

    const airResponse = await fetch(
      `${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );
    const airData = await airResponse.json();

    // Update UI
    updateCurrentWeather(currentData, name, country);
    updateHighlights(currentData, uvData, airData);
    updateForecast(forecastData);

    hideLoading();
  } catch (error) {
    console.error("Error fetching weather:", error);
    showError("Failed to fetch weather data");
    hideLoading();
  }
}

// ========================================
// UPDATE CURRENT WEATHER
// ========================================

function updateCurrentWeather(data, cityName, country) {
  // Location
  const locationEl = document.querySelector(".pin-location");
  if (locationEl) {
    locationEl.textContent = `${cityName}, ${country}`;
  }

  // Date & Day
  const date = new Date();
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const hariEl = document.querySelector(".hari");
  const tanggalEl = document.querySelector(".tanggal");

  if (hariEl) hariEl.textContent = days[date.getDay()];
  if (tanggalEl) {
    tanggalEl.textContent = `${date.getDate()} ${
      months[date.getMonth()]
    } ${date.getFullYear()}`;
  }

  // Temperature
  const suhuEl = document.querySelector(".suhu");
  const suhuMencapaiEl = document.querySelector(".suhu-mencapai");

  if (suhuEl) suhuEl.textContent = `${Math.round(data.main.temp)}°C`;
  if (suhuMencapaiEl)
    suhuMencapaiEl.textContent = `/${Math.round(data.main.temp_max)}°C`;

  // Condition
  const kondisiEl = document.querySelector(".kondisi-cuaca");
  const feelsLikeEl = kondisiEl ? kondisiEl.nextElementSibling : null;

  if (kondisiEl) kondisiEl.textContent = data.weather[0].main;
  if (feelsLikeEl)
    feelsLikeEl.textContent = `Feels like ${Math.round(data.main.feels_like)}°`;

  // Weather Icon
  const iconEl = document.querySelector(".gambar-cuaca img");
  if (iconEl) {
    const iconCode = data.weather[0].icon;
    iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  }
}

// ========================================
// UPDATE HIGHLIGHTS
// ========================================

function updateHighlights(currentData, uvData, airData) {
  const boxes = document.querySelectorAll(".box-highlight");

  // Wind Status (Box 1)
  if (boxes[0]) {
    const windSpeed = currentData.wind.speed * 3.6; // m/s to km/h
    boxes[0].querySelector(".fs-4").textContent = windSpeed.toFixed(2);

    const time = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    boxes[0].querySelector(".jam").textContent = time;
  }

  // Humidity (Box 2)
  if (boxes[1]) {
    boxes[1].querySelector(".fs-4").textContent = currentData.main.humidity;
    const humidityLevel = getHumidityLevel(currentData.main.humidity);
    boxes[1].querySelector(".jam").textContent = humidityLevel;
  }

  // UV Index (Box 3)
  if (boxes[2]) {
    const uvIndex = uvData.value || 0;
    boxes[2].querySelector(".fs-4").textContent = Math.round(uvIndex);
    boxes[2].querySelector(".jam").textContent = getUVLevel(uvIndex);
  }

  // Visibility (Box 4)
  if (boxes[3]) {
    const visibilityKm = (currentData.visibility / 1000).toFixed(1);
    boxes[3].querySelector(".fs-4").textContent = visibilityKm;

    const time = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    boxes[3].querySelector(".jam").textContent = time;
  }

  // Sunrise & Sunset
  const sunriseBoxes = document.querySelectorAll(".box-fenomena-alam");

  if (sunriseBoxes[0]) {
    const sunriseTime = new Date(currentData.sys.sunrise * 1000);
    const sunriseFormatted = sunriseTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    sunriseBoxes[0].querySelector(".waktu-fenomena-alam").textContent =
      sunriseFormatted;
  }

  if (sunriseBoxes[1]) {
    const sunsetTime = new Date(currentData.sys.sunset * 1000);
    const sunsetFormatted = sunsetTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    sunriseBoxes[1].querySelector(".waktu-fenomena-alam").textContent =
      sunsetFormatted;
  }
}

// ========================================
// UPDATE FORECAST
// ========================================

function updateForecast(data) {
  // OpenWeatherMap gives 3-hour intervals, we need daily averages
  const dailyData = processForecastData(data.list);

  const forecastBoxes = document.querySelectorAll(".box-info-cuaca");
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  dailyData.forEach((day, index) => {
    if (forecastBoxes[index]) {
      const date = new Date(day.date);
      const dayName = index === 0 ? "Today" : days[date.getDay()];
      // const dayName = days[date.getDay()];

      const hariEl = forecastBoxes[index].querySelector(".hari");
      const suhuEl = forecastBoxes[index].querySelector(".suhu");
      const imgEl = forecastBoxes[index].querySelector("img");

      if (hariEl) hariEl.textContent = dayName;
      if (suhuEl) suhuEl.textContent = `${Math.round(day.temp)}°C`;
      if (imgEl) {
        imgEl.src = `https://openweathermap.org/img/wn/${day.icon}@2x.png`;
      }
    }
  });
}

// Process forecast data to get daily averages
function processForecastData(list) {
  const dailyMap = new Map();

  list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toDateString();

    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        date: dateKey,
        temps: [],
        icons: [],
        icon: item.weather[0].icon,
      });
    }

    dailyMap.get(dateKey).temps.push(item.main.temp);
    dailyMap.get(dateKey).icons.push(item.weather[0].icon);
  });

  const dailyData = [];
  let count = 0;

  for (let [dateKey, data] of dailyMap) {
    if (count >= 6) break; // Limit to 6 days

    const avgTemp = data.temps.reduce((a, b) => a + b, 0) / data.temps.length;

    // Get most common icon
    const iconCounts = {};
    data.icons.forEach((icon) => {
      iconCounts[icon] = (iconCounts[icon] || 0) + 1;
    });
    const mostCommonIcon = Object.keys(iconCounts).reduce((a, b) =>
      iconCounts[a] > iconCounts[b] ? a : b
    );

    dailyData.push({
      date: dateKey,
      temp: avgTemp,
      icon: mostCommonIcon,
    });

    count++;
  }

  return dailyData;
}

// ========================================
// HELPER FUNCTIONS
// ========================================

function getUVLevel(uv) {
  if (uv <= 2) return "Low UV";
  if (uv <= 5) return "Moderate UV";
  if (uv <= 7) return "High UV";
  if (uv <= 10) return "Very High UV";
  return "Extreme UV";
}

function getHumidityLevel(humidity) {
  if (humidity < 30) return "Low Humidity";
  if (humidity < 60) return "Comfortable";
  if (humidity < 80) return "High Humidity";
  return "Very High";
}

function showLoading() {
  const section = document.querySelector(".weather-section");
  if (section) {
    section.style.opacity = "0.6";
    section.style.pointerEvents = "none";
  }
}

function hideLoading() {
  const section = document.querySelector(".weather-section");
  if (section) {
    section.style.opacity = "1";
    section.style.pointerEvents = "auto";
  }
}

function showError(message) {
  alert(message);
}

// ========================================
// INITIALIZE & SEARCH
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM loaded!");

  // ========================================
  // SEARCH FUNCTIONALITY
  // ========================================

  const searchForm = document.querySelector("#weather-search-form");
  const searchInput = document.querySelector("#city-search");
  const searchIcon = document.querySelector(".weather-section .ri-search-line");

  // Form submit
  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const city = searchInput.value.trim();
      console.log("Searching for:", city);

      if (city) {
        await getWeatherData(city);
        searchInput.value = "";
      } else {
        alert("Please enter a city name");
      }
    });

    console.log("✅ Search form event listener attached!");
  } else {
    console.error("❌ Search form or input not found!");
  }

  // Icon click
  if (searchIcon) {
    searchIcon.style.cursor = "pointer";
    searchIcon.addEventListener("click", async () => {
      const city = searchInput.value.trim();

      if (city) {
        await getWeatherData(city);
        searchInput.value = "";
      } else {
        alert("Please enter a city name");
      }
    });
  }

  // ========================================
  // INITIALIZE WEATHER
  // ========================================

  getUserLocation();

  // Update every 10 minutes
  setInterval(() => {
    const currentCity = document
      .querySelector(".pin-location")
      ?.textContent.split(",")[0];
    getWeatherData(currentCity || DEFAULT_CITY);
  }, 600000);

  // Load other countries weather
  setTimeout(getOtherCountriesWeather, 1000);
});
// ========================================
// AUTO DETECT USER LOCATION
// ========================================

function getUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Get city name from coordinates
          const response = await fetch(
            `${GEO_URL}/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
          );
          const data = await response.json();

          if (data && data.length > 0) {
            await getWeatherData(data[0].name);
          } else {
            await getWeatherData();
          }
        } catch (error) {
          console.error("Geolocation error:", error);
          await getWeatherData();
        }
      },
      (error) => {
        console.log("Geolocation denied:", error);
        getWeatherData(); // Fallback to default city
      }
    );
  } else {
    getWeatherData(); // Fallback to default city
  }
}

// ========================================
// OTHER COUNTRIES WEATHER (BONUS)
// ========================================

async function getOtherCountriesWeather() {
  const countries = [
    { name: "Australia", city: "Canberra" },
    { name: "Japan", city: "Tokyo" },
  ];

  const countryBoxes = document.querySelectorAll(".cuaca-negara-lain");

  for (let i = 0; i < countries.length && i < countryBoxes.length; i++) {
    try {
      const response = await fetch(
        `${BASE_URL}/weather?q=${countries[i].city}&units=metric&appid=${API_KEY}`
      );
      const data = await response.json();

      const box = countryBoxes[i];

      box.querySelector(".negara").textContent =
        countries[i].name.toLowerCase();
      box.querySelector(".kota").textContent = countries[i].city.toLowerCase();
      box.querySelector(".ket-cuaca").textContent =
        data.weather[0].main.toLowerCase();

      const tempEl = box.querySelector(".fs-5");
      const minTempEl = tempEl.parentElement;

      tempEl.textContent = `${Math.round(data.main.temp)}°`;
      minTempEl.innerHTML = `<span class="fs-5 fw-semibold">${Math.round(
        data.main.temp
      )}°</span>/${Math.round(data.main.temp_min)}°`;

      box.querySelector(
        "img"
      ).src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    } catch (error) {
      console.error(`Error fetching ${countries[i].city} weather:`, error);
    }
  }
}

// Call after main weather loads
setTimeout(getOtherCountriesWeather, 1000);
