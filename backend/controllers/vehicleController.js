const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

const addVehicle = async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;

    if (!name || !capacityKg || !tyres) {
      return res.status(400).json({ message: 'All fields are required: name, capacityKg, tyres' });
    }

    if (typeof capacityKg !== 'number' || typeof tyres !== 'number') {
      return res.status(400).json({ message: 'CapacityKg and tyres must be numbers' });
    }

    if (capacityKg <= 0 || tyres <= 0) {
      return res.status(400).json({ message: 'CapacityKg and tyres must be positive numbers' });
    }

    const vehicle = await Vehicle.create({
      name,
      capacityKg,
      tyres,
      addedBy: req.user ? req.user.id : null
    });

    console.log(`Vehicle added: ${vehicle.name}`);
    res.status(201).json(vehicle);
  } catch (error) {
    console.error('Error adding vehicle:', error);
    res.status(500).json({ message: 'Server error while adding vehicle' });
  }
};

const getAvailableVehicles = async (req, res) => {
  try {
    console.log('Searching for available vehicles...');
    console.log('Query params:', req.query);

    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;

    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ 
        message: 'All query parameters are required: capacityRequired, fromPincode, toPincode, startTime' 
      });
    }

    const capacity = parseInt(capacityRequired);
    if (isNaN(capacity) || capacity <= 0) {
      return res.status(400).json({ message: 'CapacityRequired must be a positive number' });
    }

    const fromPin = parseInt(fromPincode);
    const toPin = parseInt(toPincode);
    if (isNaN(fromPin) || isNaN(toPin)) {
      return res.status(400).json({ message: 'Pincodes must be valid numbers' });
    }

    const startDateTime = new Date(startTime);
    if (isNaN(startDateTime.getTime())) {
      return res.status(400).json({ message: 'StartTime must be a valid date' });
    }

    const estimatedRideDurationHours = Math.abs(toPin - fromPin) % 24;
    console.log(`Estimated ride duration: ${estimatedRideDurationHours} hours`);
    
    const endTime = new Date(startDateTime.getTime() + estimatedRideDurationHours * 60 * 60 * 1000);
    console.log(`Time window: ${startDateTime.toISOString()} to ${endTime.toISOString()}`);

    const vehicles = await Vehicle.find({
      capacityKg: { $gte: capacity }
    });
    console.log(`Found ${vehicles.length} vehicles with sufficient capacity`);

    const availableVehicles = [];
    
    for (const vehicle of vehicles) {
      const conflictingBooking = await Booking.findOne({
        vehicleId: vehicle._id,
        $or: [
          {
            startTime: { $lt: endTime },
            endTime: { $gt: startDateTime }
          }
        ]
      });

      if (!conflictingBooking) {
        availableVehicles.push({
          ...vehicle.toObject(),
          estimatedRideDurationHours
        });
      } else {
        console.log(`Vehicle ${vehicle.name} has conflicting booking`);
      }
    }

    console.log(`Found ${availableVehicles.length} available vehicles`);
    res.status(200).json(availableVehicles);
  } catch (error) {
    console.error('Error in getAvailableVehicles:', error);
    res.status(500).json({ message: 'Server error while searching vehicles' });
  }
};

module.exports = { addVehicle, getAvailableVehicles };