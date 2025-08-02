const express = require('express')
const CarListing = require('../models/CarListing')
const User = require('../models/User')
const { auth } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/favorites
// @desc    Get user favorites
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('favorites')
    res.json(user.favorites)
  } catch (error) {
    console.error('Get favorites error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   POST /api/favorites/:id
// @desc    Add to favorites
// @access  Private
router.post('/:id', auth, async (req, res) => {
  try {
    const listing = await CarListing.findById(req.params.id)
    
    if (!listing) {
      return res.status(404).json({ message: 'Car listing not found' })
    }

    const user = await User.findById(req.user.id)
    
    if (user.favorites.includes(req.params.id)) {
      return res.status(400).json({ message: 'Already in favorites' })
    }

    user.favorites.push(req.params.id)
    await user.save()

    res.json({ message: 'Added to favorites' })
  } catch (error) {
    console.error('Add to favorites error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   DELETE /api/favorites/:id
// @desc    Remove from favorites
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    
    user.favorites = user.favorites.filter(id => id.toString() !== req.params.id)
    await user.save()

    res.json({ message: 'Removed from favorites' })
  } catch (error) {
    console.error('Remove from favorites error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 