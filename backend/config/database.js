const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fleetlink');
    console.log('MongoDB connected');
  } catch (error) {
    console.log('Database error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;