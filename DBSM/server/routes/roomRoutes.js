const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

// @route   GET /api/rooms
// @desc    Get all rooms
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { genderType, isActive } = req.query;
    const filter = {};

    if (genderType) filter.genderType = genderType;
    filter.isActive = isActive === 'false' ? false : true;

    const rooms = await Room.find(filter).sort({ genderType: 1, roomNumber: 1 });

    const boysRooms = rooms.filter(r => r.genderType === 'Boys');
    const girlsRooms = rooms.filter(r => r.genderType === 'Girls');

    const totalBoysCapacity = boysRooms.reduce((sum, r) => sum + r.capacity, 0);
    const totalGirlsCapacity = girlsRooms.reduce((sum, r) => sum + r.capacity, 0);

    res.status(200).json({
      success: true,
      count: rooms.length,
      boysRoomsCount: boysRooms.length,
      girlsRoomsCount: girlsRooms.length,
      totalBoysCapacity,
      totalGirlsCapacity,
      totalCapacity: totalBoysCapacity + totalGirlsCapacity,
      rooms,
      boysRooms,
      girlsRooms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching rooms',
      error: error.message
    });
  }
});

// @route   GET /api/rooms/:id
// @desc    Get a single room
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.status(200).json({
      success: true,
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching room',
      error: error.message
    });
  }
});

// @route   POST /api/rooms
// @desc    Add a new room
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { roomNumber, roomName, capacity, genderType } = req.body;

    if (!roomNumber || !roomName || !capacity || !genderType) {
      return res.status(400).json({
        success: false,
        message: 'Room number, name, capacity, and gender type are required'
      });
    }

    // Check if room number already exists
    const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: 'A room with this number already exists'
      });
    }

    const room = await Room.create({
      roomNumber: roomNumber.trim(),
      roomName: roomName.trim(),
      capacity: parseInt(capacity),
      genderType
    });

    res.status(201).json({
      success: true,
      message: 'Room added successfully',
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding room',
      error: error.message
    });
  }
});

// @route   PUT /api/rooms/:id
// @desc    Update a room
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { roomNumber, roomName, capacity, genderType, isActive } = req.body;

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check for duplicate room number (excluding current room)
    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
      if (existingRoom) {
        return res.status(400).json({
          success: false,
          message: 'A room with this number already exists'
        });
      }
    }

    // Update fields
    if (roomNumber) room.roomNumber = roomNumber.trim();
    if (roomName) room.roomName = roomName.trim();
    if (capacity) room.capacity = parseInt(capacity);
    if (genderType) room.genderType = genderType;
    if (typeof isActive !== 'undefined') room.isActive = isActive;

    await room.save();

    res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating room',
      error: error.message
    });
  }
});

// @route   DELETE /api/rooms/:id
// @desc    Delete a room
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    await Room.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting room',
      error: error.message
    });
  }
});

module.exports = router;
