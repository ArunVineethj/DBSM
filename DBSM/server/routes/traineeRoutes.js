const express = require('express');
const router = express.Router();
const Trainee = require('../models/Trainee');
const { protect } = require('../middleware/auth');

// @route   GET /api/trainees
// @desc    Get all trainees (public for allocation display)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { gender, isActive, location } = req.query;
    const filter = {};

    if (gender) filter.gender = gender;
    if (location) filter.fromLocation = new RegExp(location, 'i');
    // Default to showing only active trainees unless specified
    filter.isActive = isActive === 'false' ? false : true;

    const trainees = await Trainee.find(filter).sort({ gender: 1, name: 1 });

    // Separate boys and girls for easier UI rendering
    const boys = trainees.filter(t => t.gender === 'Boys');
    const girls = trainees.filter(t => t.gender === 'Girls');

    // Get unique locations
    const locations = [...new Set(trainees.map(t => t.fromLocation))].sort();

    res.status(200).json({
      success: true,
      count: trainees.length,
      boysCount: boys.length,
      girlsCount: girls.length,
      locations,
      trainees,
      boys,
      girls
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trainees',
      error: error.message
    });
  }
});

// @route   GET /api/trainees/:id
// @desc    Get a single trainee
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const trainee = await Trainee.findById(req.params.id);

    if (!trainee) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found'
      });
    }

    res.status(200).json({
      success: true,
      trainee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trainee',
      error: error.message
    });
  }
});

// @route   POST /api/trainees
// @desc    Add a new trainee
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, fromLocation, gender } = req.body;

    if (!name || !fromLocation || !gender) {
      return res.status(400).json({
        success: false,
        message: 'Name, location, and gender are required'
      });
    }

    const trainee = await Trainee.create({
      name: name.trim(),
      fromLocation: fromLocation.trim(),
      gender
    });

    res.status(201).json({
      success: true,
      message: 'Trainee added successfully',
      trainee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding trainee',
      error: error.message
    });
  }
});

// @route   POST /api/trainees/bulk
// @desc    Add multiple trainees at once
// @access  Private
router.post('/bulk', protect, async (req, res) => {
  try {
    const { trainees } = req.body;

    if (!trainees || !Array.isArray(trainees) || trainees.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of trainees'
      });
    }

    const createdTrainees = await Trainee.insertMany(trainees);

    res.status(201).json({
      success: true,
      message: `${createdTrainees.length} trainees added successfully`,
      trainees: createdTrainees
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding trainees',
      error: error.message
    });
  }
});

// @route   PUT /api/trainees/:id
// @desc    Update a trainee
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, fromLocation, gender, isActive } = req.body;

    const trainee = await Trainee.findById(req.params.id);

    if (!trainee) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found'
      });
    }

    // Update fields
    if (name) trainee.name = name.trim();
    if (fromLocation) trainee.fromLocation = fromLocation.trim();
    if (gender) trainee.gender = gender;
    if (typeof isActive !== 'undefined') trainee.isActive = isActive;

    await trainee.save();

    res.status(200).json({
      success: true,
      message: 'Trainee updated successfully',
      trainee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating trainee',
      error: error.message
    });
  }
});

// @route   DELETE /api/trainees/:id
// @desc    Delete a trainee
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const trainee = await Trainee.findById(req.params.id);

    if (!trainee) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found'
      });
    }

    await Trainee.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Trainee deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting trainee',
      error: error.message
    });
  }
});

module.exports = router;
