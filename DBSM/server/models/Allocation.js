const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema({
  allocationDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  durationDays: {
    type: Number,
    required: true,
    min: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  allocations: [{
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true
    },
    roomNumber: String,
    roomName: String,
    capacity: Number,
    genderType: String,
    assignedTrainees: [{
      trainee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainee'
      },
      name: String,
      fromLocation: String,
      gender: String
    }]
  }],
  totalTraineesAllocated: {
    type: Number,
    default: 0
  },
  totalRoomsUsed: {
    type: Number,
    default: 0
  },
  boysAllocated: {
    type: Number,
    default: 0
  },
  girlsAllocated: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
allocationSchema.index({ isActive: 1, expiryDate: -1 });

// Method to check if allocation is still valid
allocationSchema.methods.isValid = function() {
  return this.isActive && new Date() < this.expiryDate;
};

// Method to get days remaining
allocationSchema.methods.getDaysRemaining = function() {
  const now = new Date();
  const expiry = new Date(this.expiryDate);
  const diffTime = expiry - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

module.exports = mongoose.model('Allocation', allocationSchema);
