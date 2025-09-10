const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

const createBooking = async (req, res) => {
  try {
    const { vehicleId, fromPincode, toPincode, startTime } = req.body;
    const customerId = req.user.id;

    if (!vehicleId || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ 
        message: 'All fields are required: vehicleId, fromPincode, toPincode, startTime' 
      });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const estimatedRideDurationHours = Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
    const startDateTime = new Date(startTime);
    const endTime = new Date(startDateTime.getTime() + estimatedRideDurationHours * 60 * 60 * 1000);

    const conflictingBooking = await Booking.findOne({
      vehicleId,
      status: { $ne: 'cancelled' },
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startDateTime }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(409).json({ 
        message: 'Vehicle is already booked for the selected time slot' 
      });
    }

    const booking = await Booking.create({
      vehicleId,
      customerId,
      fromPincode,
      toPincode,
      startTime: startDateTime,
      endTime,
      estimatedRideDurationHours,
      status: 'confirmed'
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('vehicleId', 'name capacityKg tyres')
      .populate('customerId', 'name email');

    console.log(`Booking created: ${booking._id}`);
    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Server error while creating booking' });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const customerId = req.user.id;

    const bookings = await Booking.find({ customerId })
      .populate('vehicleId', 'name capacityKg tyres')
      .sort({ createdAt: -1 }); 

    console.log(`Found ${bookings.length} bookings for user ${customerId}`);
    res.status(200).json(bookings);
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
};

const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { fromPincode, toPincode, startTime } = req.body;
    const customerId = req.user.id;

    const booking = await Booking.findOne({ _id: id, customerId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or unauthorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot update a cancelled booking' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot update a completed booking' });
    }

    const newStartTime = new Date(startTime);
    if (newStartTime < new Date()) {
      return res.status(400).json({ message: 'Cannot update to a past date' });
    }

    const estimatedRideDurationHours = Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
    const newEndTime = new Date(newStartTime.getTime() + estimatedRideDurationHours * 60 * 60 * 1000);

    const conflictingBooking = await Booking.findOne({
      _id: { $ne: id },
      vehicleId: booking.vehicleId,
      status: { $ne: 'cancelled' },
      $or: [
        {
          startTime: { $lt: newEndTime },
          endTime: { $gt: newStartTime }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(409).json({ 
        message: 'Vehicle is already booked for the new selected time slot' 
      });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      {
        fromPincode,
        toPincode,
        startTime: newStartTime,
        endTime: newEndTime,
        estimatedRideDurationHours
      },
      { new: true }
    ).populate('vehicleId', 'name capacityKg tyres');

    console.log(`Booking updated: ${id}`);
    res.status(200).json(updatedBooking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ message: 'Server error while updating booking' });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const customerId = req.user.id;

    const booking = await Booking.findOne({ _id: id, customerId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or unauthorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed booking' });
    }

    const cancelledBooking = await Booking.findByIdAndUpdate(
      id,
      { 
        status: 'cancelled',
        cancelledAt: new Date()
      },
      { new: true }
    ).populate('vehicleId', 'name capacityKg tyres');

    console.log(`Booking cancelled: ${id}`);
    res.status(200).json({
      message: 'Booking cancelled successfully',
      booking: cancelledBooking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Server error while cancelling booking' });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  updateBooking,
  cancelBooking
};