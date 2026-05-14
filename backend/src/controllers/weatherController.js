const axios = require('axios');


exports.getWeather = async (req, res) => {
  try {
    const { latitude, longitude, region } = req.query;

    const lat = latitude || process.env.DEFAULT_LAT;
    const lon = longitude || process.env.DEFAULT_LON;
    const city = region || process.env.DEFAULT_CITY;

    const response = await axios.get(
      `${process.env.OPENWEATHER_BASE_URL}/weather`,
      {
        params: {
          lat: lat,
          lon: lon,
          appid: process.env.OPENWEATHER_API_KEY,
          units: 'metric' , 
          lang: 'fr',
        },
        timeout: 10000 
      }
    );

    // Extraire les données de la réponse
    const { main, weather, wind, clouds, rain } = response.data;

    // Structure simplifiée pour L2
    const weatherData = {
      city: city,
      currentTemp: main.temp,
      feelsLike: main.feels_like,
      humidity: main.humidity,
      pressure: main.pressure,
      rainfall: rain?.['1h'] || 0,
      windSpeed: wind.speed,
      windDirection: wind.deg,
      cloudiness: clouds.all,
      description: weather[0].description,
      mainWeather: weather[0].main,
      icone: weather[0].icone,
      fetchedAt: new Date(),
      recommendation: exports.getWeatherRecommendation({
        main,
        weather,
        rainfall: rain?.['1h'] || 0
      })
    };

    res.json(weatherData);
  } catch (error) {
    console.error('Erreur météo:', error.message);
    res.status(500).json({ 
      error: 'Erreur lors de la récupération de la météo: ' + error.message 
    });
  }
};

exports.getWeatherForecast = async (req, res) => {
  try {
    const { latitude, longitude, days } = req.query;
    
    const lat = latitude || process.env.DEFAULT_LAT;
    const lon = longitude || process.env.DEFAULT_LON;
    const daysLimit = parseInt(days) || 5;

    // Appel API OpenWeatherMap pour les prévisions
    const response = await axios.get(
      `${process.env.OPENWEATHER_BASE_URL}/forecast`,
      {
        params: {
          lat: lat,
          lon: lon,
          appid: process.env.OPENWEATHER_API_KEY,
          units: 'metric',
          lang: 'fr',
        },
        timeout: 5000 // 5 secondes
      }
    );

    // Traiter les données (un point par jour)
    const forecast = response.data.list
      .slice(0, daysLimit * 8)  // 8 points par jour x nombre de jours
      .filter((_, i) => i % 8 === 0)  // Prendre 1 sur 8
      .map(day => ({
        date: new Date(day.dt * 1000),
        tempMin: day.main.temp_min,
        tempMax: day.main.temp_max,
        humidity: day.main.humidity,
        rainfall: day.rain?.['3h'] || 0,
        windSpeed: day.wind.speed,
        description: day.weather[0].description,
        mainWeather: day.weather[0].main,
        icone: day.weather[0].icone,
        recommendation: exports.getWeatherRecommendation({
          main: day.main,
          weather: day.weather,
          rainfall: day.rain?.['3h'] || 0
        })
      }));

    res.json({
      forecast: forecast,
      daysCount: forecast.length
    });
  } catch (error) {
    console.error('Erreur prévisions:', error.message);
    res.status(500).json({ 
      error: 'Erreur lors de la récupération des prévisions: ' + error.message 
    });
  }
};

exports.getWeatherRecommendation = (weatherData) => {
  const { main, weather, rainfall } = weatherData;
  const hasRain = rainfall > 0;
  const temp = main.temp;
  const humidity = main.humidity;

  // Logique simple pour recommandations agricoles
  if (hasRain && humidity > 80) {
    return {
      level: 'optimal',
      text: 'Tsara ny toetr\'andro ho an\'ny fambolena. Mety tsara ny orana sy ny hamandoana.',
      icone: 'fas fa-cloud-rain'
    };
  } 
  else if (temp > 30) {
    return {
      level: 'warning',
      text: 'Mafana ny andro, aza adino ny manondraka rano.',
      icone: 'fas fa-sun'
    };
  } 
  else if (temp < 15) {
    return {
      level: 'alert',
      text: 'Mangatsiaka ny andro, tandremo ny voly mora simba amin\' ny hatsiaka.',
      icone: 'fas fa-snowflake'
    };
  } 
  else if (humidity < 40) {
    return {
      level: 'warning',
      text: 'Maina ny tany, aza adino ny manondraka rano',
      icone: 'fas fa-water'
    };
  } 
  else {
    return {
      level: 'normal',
      text: 'Mety tsara ny toetra ny andro anambolena voly.',
      icone: 'fas fa-cloud'
    };
  }
};
