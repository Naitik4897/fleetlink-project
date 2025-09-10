const express = require('express');
const { addVehicle, getAvailableVehicles } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/available', getAvailableVehicles);

router.post('/', protect, authorize('administrator'), addVehicle);

module.exports = router;