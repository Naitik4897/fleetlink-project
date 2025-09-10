const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  
  capacityKg: {
    type: Number,
    required: true
  },
  
  tyres: {
    type: Number,
    required: true
  },
  
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vehicle', vehicleSchema);