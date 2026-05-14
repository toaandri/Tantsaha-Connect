const express = require('express');
const router = express.Router();
const adviceController = require('../controllers/adviceController');

router.get('/', adviceController.getAllAdvice);

module.exports = router;