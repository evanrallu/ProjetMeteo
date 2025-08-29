// --- Petit utilitaire DOM
const $ = (id) => document.getElementById(id);

// --- Mapping code météo → description + emoji
const WEATHER_MAP = {
  0:  { text: "Ciel dégagé", emoji: "☀️" },
  1:  { text: "Principalement dégagé", emoji: "🌤️" },
  2:  { text: "Partiellement nuageux", emoji: "⛅" },
  3:  { text: "Couvert", emoji: "☁️" },
  45: { text: "Brouillard", emoji: "🌫️" },
  48: { text: "Brouillard givrant", emoji: "🌫️❄️" },
  51: { text: "Bruine légère", emoji: "🌦️" },
  53: { text: "Bruine modérée", emoji: "🌦️" },
  55: { text: "Bruine forte", emoji: "🌧️" },
  61: { text: "Pluie faible", emoji: "🌦️" },
  63: { text: "Pluie modérée", emoji: "🌧️" },
  65: { text: "Pluie forte", emoji: "🌧️💧" },
  71: { text: "Neige faible", emoji: "🌨️" },
  73: { text: "Neige modérée", emoji: "🌨️" },
  75: { text: "Neige forte", emoji: "❄️" },
  95: { text: "Orage", emoji: "⛈️" }
};

const form = $("search-form");
const input = $("city-input");
const card = $("card");
const errBox = $("error");

const cityNameEl = $("city-name");
const tempEl = $("temperature");
const windEl = $("wind");
const humidityEl = $("humidity");
const descEl = $("description");
const emojiEl = $("emoji");
const updatedEl = $("updated");

// Charger la dernière ville depuis le stockage local
window.addEventListener("DOMContentLoaded", () => {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    input.value = lastCity;
    searchCity(lastCity);
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) {
    showError("Entre le nom d’une ville (ex : Paris).");
    return;
  }
  searchCity(city);
});

async function searchCity(city) {
  hideError();

  try {
    // 1) Géocodage
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`;
    const geoRes = await fetch(geoURL);
    const geo = await geoRes.json();

    if (!geo.results || geo.results.length === 0) {
      showError("Ville introuvable. Essaie avec une autre orthographe.");
      return;
    }

    const place = geo.results[0];
    const { latitude, longitude, name, country_code } = place;

    // 2) Météo actuelle
    const meteoURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
    const meteoRes = await fetch(meteoURL);
    const meteo = await meteoRes.json();

    const cur = meteo.current;
    if (!cur) {
      showError("Impossible de récupérer la météo.");
      return;
    }

    // 3) Affichage
    const code = cur.weather_code;
    const info = WEATHER_MAP[code] || { text: "Conditions inconnues", emoji: "🌡️" };

    cityNameEl.textContent = `${name} (${country_code})`;
    tempEl.textContent = `${Math.round(cur.temperature_2m)}°C`;
    windEl.textContent = Math.round(cur.wind_speed_10m);
    humidityEl.textContent = Math.round(cur.relative_humidity_2m);
    descEl.textContent = info.text;
    emojiEl.textContent = info.emoji;

    updatedEl.textContent = new Date().toLocaleString();

    card.style.display = "block";
    localStorage.setItem("lastCity", city);
  } catch (err) {
    console.error(err);
    showError("Problème réseau. Vérifie ta connexion.");
  }
}

function showError(message) {
  errBox.textContent = message;
  errBox.style.display = "block";
  card.style.display = "none";
}
function hideError() {
  errBox.style.display = "none";
}
