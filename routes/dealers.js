const express = require('express')
const User = require('../models/User')
const CarListing = require('../models/CarListing')
const { optionalAuth } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/dealers
// @desc    Get all dealers
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 12, location, verified } = req.query

    const filter = { role: 'dealer' }
    if (location) filter['dealerInfo.city'] = { $regex: location, $options: 'i' }
    if (verified === 'true') filter.isVerified = true

    const skip = (parseInt(page) - 1) * parseInt(limit)
    
    const dealers = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    const total = await User.countDocuments(filter)
    const totalPages = Math.ceil(total / parseInt(limit))

    res.json({
      dealers,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    })
  } catch (error) {
    console.error('Get dealers error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   GET /api/dealers/:id
// @desc    Get dealer profile
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const dealer = await User.findById(req.params.id)
      .select('-password')

    if (!dealer || dealer.role !== 'dealer') {
      return res.status(404).json({ message: 'Dealer not found' })
    }

    // Get dealer's listings
    const listings = await CarListing.find({ dealer: req.params.id })
      .sort({ createdAt: -1 })
      .limit(10)

    res.json({
      dealer,
      listings
    })
  } catch (error) {
    console.error('Get dealer error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 