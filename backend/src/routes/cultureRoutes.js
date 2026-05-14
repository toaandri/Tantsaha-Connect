const express = require('express');
const router = express.Router();
const cultureController = require('../controllers/cultureController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, cultureController.createCulture);

router.get('/', authenticate, cultureController.getCultures);

router.get('/:id', authenticate, cultureController.getCultureById);

router.patch('/:id/status', authenticate, cultureController.updateCultureStatus);

module.exports = router;
