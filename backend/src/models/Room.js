const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  baseRent: {
    type: Number,
    required: true,
    default: 0
  },
  isOccupied: {
    type: Boolean,
    default: false
  },
  depositBalance: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', RoomSchema);
