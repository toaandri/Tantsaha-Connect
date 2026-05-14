const express = require('express');
const router = express.Router();
const observationController = require('../controllers/observationController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, observationController.createObservation);

router.get('/', authenticate, observationController.getAllObservations);

router.get('/culture/:cultureId', authenticate, observationController.getObservationsByCulture);

router.delete('/:id', authenticate, observationController.deleteObservation);

module.exports = router;