const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

router.get('/current', weatherController.getWeather);

router.get('/forecast', weatherController.getWeatherForecast);

module.exports = router;