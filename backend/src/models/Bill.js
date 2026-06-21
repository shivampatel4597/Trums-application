const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  billingMonth: {
    type: String, // e.g., "June 2026"
    required: true
  },
  previousReading: {
    type: Number,
    required: true
  },
  currentReading: {
    type: Number,
    required: true
  },
  electricityRate: {
    type: Number,
    required: true
  },
  electricityBill: {
    type: Number,
    required: true
  },
  baseRent: {
    type: Number,
    required: true
  },
  totalDue: {
    type: Number,
    required: true
  },
  cloudinaryImageUrl: {
    type: String,
    required: true
  },
  rentStatus: {
    type: String,
    enum: ['Pending', 'Paid'],
    default: 'Pending'
  },
  utilityStatus: {
    type: String,
    enum: ['Pending', 'Paid'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate bills for the same room in the same month
BillSchema.index({ roomId: 1, billingMonth: 1 }, { unique: true });

module.exports = mongoose.model('Bill', BillSchema);
