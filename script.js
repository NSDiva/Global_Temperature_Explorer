// Import the necessary components from the Three.js library
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const API_KEY = '30012f79b9ee9d503b44f9f6e04c0521'; // Weatherstack API Key
const globeContainer = document.getElementById('globe-container');
const locationInput = document.getElementById('location-input');
const searchButton = document.getElementById('search-button');
const globeStateDiv = document.getElementById('globe-state'); 
const weatherResultDiv = document.getElementById('weather-result');

const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(
    75, 
    globeContainer.clientWidth / globeContainer.clientHeight, 
    0.1, 
    1000
);
camera.position.z = 2.5; 

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(globeContainer.clientWidth, globeContainer.clientHeight);
renderer.setClearColor(0xffffff); // Set white background for the canvas
renderer.setPixelRatio(window.devicePixelRatio);
globeContainer.appendChild(renderer.domElement);

// Create the Globe
const geometry = new THREE.SphereGeometry(1.2, 64, 64);
const textureLoader = new THREE.TextureLoader();
// Using the provided image.jpeg file
const texture = textureLoader.load('image.jpeg'); 

const material = new THREE.MeshLambertMaterial({
    map: texture, 
});

const globe = new THREE.Mesh(geometry, material);
scene.add(globe);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1.8); 
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
directionalLight.position.set(5, 3, 5);
scene.add(directionalLight);


// Animation Loop (The Rotator)
function animate() {
    requestAnimationFrame(animate);
    // Only rotate the globe when the result div is hidden (i.e., when globe-state is visible)
    if (!globeStateDiv.classList.contains('hidden')) {
        globe.rotation.y += 0.005; 
    }
    renderer.render(scene, camera);
}

animate();

// Handle Window Resizing
window.addEventListener('resize', () => {
    const newWidth = globeContainer.clientWidth;
    const newHeight = globeContainer.clientHeight;
    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
});

searchButton.addEventListener('click', handleSearch);
locationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

function handleSearch() {
    let city = locationInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        alert("Please enter a city name");
    }
}

// Function to fetch weather data
function getWeather(city) {
    // Show loading state and hide globe
    console.log(city);
    searchButton.disabled = true;
    searchButton.textContent = 'Searching...';
    globeStateDiv.classList.add('hidden');
    weatherResultDiv.classList.remove('hidden');
    weatherResultDiv.innerHTML = '<p style="text-align: center;">Loading weather data...</p>';

    fetch(`http://api.weatherstack.com/current?access_key=${API_KEY}&query=${city}`)
        .then(response => response.json())
        .then(data => {
            console.log(data);
            if (data.error) {
                displayError(`Error: ${data.error.info}`);
                return;
            }
            if (!data.current) {
                displayError("Could not find weather data for that location.");
                return;
            }
            displayWeather(data);
        })
        .catch(error => {
            console.error("Error fetching weather data:", error);
            displayError("Failed to fetch weather data. Please check your network connection.");
        })
        .finally(() => {
            searchButton.disabled = false;
            searchButton.textContent = 'Search';
        });
}

// Function to display weather data
function displayWeather(data) {
    const weatherDesc = data.current.weather_descriptions[0];
    const iconClass = getWeatherIcon(weatherDesc);
    const weatherCity = data.location.name;
    const weatherRegion = data.location.region;
    const weatherCountry = data.location.country;
    const weatherTemp = data.current.temperature;
    const weatherHumidity = data.current.humidity;
    const weatherVisibility = data.current.visibility;
    const weatherWindDirection = data.current.wind_dir;
    const weatherWindSpeed = data.current.wind_speed;
    const weatherLocalTime = data.location.localtime;
    const weatherTimeZone = data.location.timezone_id;
    const weatherLat = data.location.lat;
    const weatherLon = data.location.lon;

    weatherResultDiv.innerHTML = `
        <h3>Weather in ${weatherCity}, ${weatherRegion}</h3>
        <p class="description-line">
            <i class="fas ${iconClass}" style="color: ${getIconColor(iconClass)}; margin-right: 10px;"></i>
            ${weatherDesc}
        </p>

        <p class="main-temp">${weatherTemp}°C</p>

        <div class="details-grid">
            <div>Humidity: ${weatherHumidity}%</div>
            <div>Wind Speed: ${weatherWindSpeed} KMPH</div>
            <div>Visibility: ${weatherVisibility}km</div>
            <div>Wind Dir: ${weatherWindDirection}</div>
            <div>Local Time: ${weatherLocalTime.split(' ')[1]}</div>
            <div>Timezone: ${weatherTimeZone}</div>
            <div>Latitude: ${weatherLat}</div>
            <div>Longitude: ${weatherLon}</div>
        </div>
        
        <p style="text-align: center; margin-top: 20px;">
             <button class="search-btn" onclick="returnToGlobe()">Start New Search</button>
        </p>
    `;
}

// Function to choose an icon based on weather description (from your weather.js)
function getWeatherIcon(description) {
    switch (description.toLowerCase()) {
        case "sunny":
            return "fa-sun"; 
        case "partly cloudy":
            return "fa-cloud-sun";
        case "cloudy":
            return "fa-cloud";
        case "broken clouds":
            return "fa-cloud-meatball";
        case "rain":
            return "fa-cloud-showers-heavy";
        case "light rain":
            return "fa-cloud-rain";
        case "thunder":
            return "fa-bolt";
        case "snow":
            return "fa-snowflake";
        case "haze":
            return "fa-smog"; // Using smog for haze/smoke
        case "smoke":
            return "fa-smog";
        default:
            return "fa-sun"; 
    }
}

// Helper for icon color (optional)
function getIconColor(iconClass) {
    if (iconClass === "fa-sun") return "#ffc107";
    if (iconClass.includes("cloud")) return "#80bfff";
    if (iconClass === "fa-snowflake") return "#c9e2ff";
    return "#3b82f6"; // Default blue
}

function displayError(message) {
    weatherResultDiv.innerHTML = `
        <div style="padding: 20px; text-align: center;">
            <h3 style="color: red;">Search Failed</h3>
            <p>${message}</p>
            <button class="search-btn" onclick="returnToGlobe()">Try Again</button>
        </div>
    `;
}

// Global function to allow the button inside the innerHTML to work
window.returnToGlobe = function() {
    weatherResultDiv.classList.add('hidden');
    globeStateDiv.classList.remove('hidden');
    locationInput.value = ''; // Clear input field
};