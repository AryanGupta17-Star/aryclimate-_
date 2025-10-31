const apiKey = 'YOUR_API_KEY'; // Replace with your OpenWeatherMap API key

document.getElementById('fetchBtn').addEventListener('click', async () => {
    const city = document.getElementById('cityInput').value.trim();
    if (!city) {
        showError('Please enter a city name.');
        return;
    }

    try {
        // Step 1: Get lat/lon from city name
        const geoResponse = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`);
        const geoData = await geoResponse.json();
        if (!geoData.length) {
            showError('City not found.');
            return;
        }
        const { lat, lon, name } = geoData[0];

        // Step 2: Get AQI data
        const aqiResponse = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`);
        const aqiData = await aqiResponse.json();
        const aqi = aqiData.list[0].main.aqi; // AQI value (1-5 scale)
        const components = aqiData.list[0].components; // Pollutant levels

        // Display results
        document.getElementById('cityName').textContent = name;
        const aqiCircle = document.getElementById('aqiCircle');
        const aqiStatus = document.getElementById('aqiStatus');
        aqiCircle.textContent = aqi;
        aqiCircle.className = 'aqi-circle'; // Reset classes

        // Style based on AQI level (1=Good, 5=Very Poor)
        const colors = {
            1: { bg: '#00ff00', status: 'Good' },
            2: { bg: '#ffff00', status: 'Fair' },
            3: { bg: '#ff9900', status: 'Moderate' },
            4: { bg: '#ff0000', status: 'Poor' },
            5: { bg: '#990000', status: 'Very Poor' }
        };
        const { bg, status } = colors[aqi] || colors[5];
        aqiCircle.style.background = bg;
        aqiStatus.textContent = status;

        // Display pollutants
        const pollutantList = document.getElementById('pollutantList');
        pollutantList.innerHTML = '';
        Object.entries(components).forEach(([key, value]) => {
            const li = document.createElement('li');
            li.textContent = `${key.toUpperCase()}: ${value} µg/m³`;
            pollutantList.appendChild(li);
        });

        document.getElementById('results').classList.remove('hidden');
        document.getElementById('error').classList.add('hidden');
    } catch (error) {
        showError('Error fetching data. Check your API key or try again.');
        console.error(error);
    }
});

function showError(message) {
    document.getElementById('error').textContent = message;
    document.getElementById('error').classList.remove('hidden');
    document.getElementById('results').classList.add('hidden');
}