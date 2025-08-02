const express = require('express')
const { body, validationResult } = require('express-validator')
const CarListing = require('../models/CarListing')
const { auth, optionalAuth } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/listings
// @desc    Get all car listings with filters
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      make,
      model,
      minPrice,
      maxPrice,
      minYear,
      maxYear,
      fuelType,
      transmission,
      location,
      category,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query

    // Build filter object
    const filter = {}
    
    if (make) filter.make = { $regex: make, $options: 'i' }
    if (model) filter.model = { $regex: model, $options: 'i' }
    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = parseInt(minPrice)
      if (maxPrice) filter.price.$lte = parseInt(maxPrice)
    }
    if (minYear || maxYear) {
      filter.year = {}
      if (minYear) filter.year.$gte = parseInt(minYear)
      if (maxYear) filter.year.$lte = parseInt(maxYear)
    }
    if (fuelType) filter.fuelType = fuelType
    if (transmission) filter.transmission = transmission
    if (location) filter.location = { $regex: location, $options: 'i' }
    if (category) filter.category = category

    // Build sort object
    const sort = {}
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1

    const skip = (parseInt(page) - 1) * parseInt(limit)
    
    const listings = await CarListing.find(filter)
      .populate('seller', 'name email phone')
      .populate('dealer', 'name dealerInfo')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))

    const total = await CarListing.countDocuments(filter)
    const totalPages = Math.ceil(total / parseInt(limit))

    res.json({
      listings,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    })
  } catch (error) {
    console.error('Get listings error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   GET /api/listings/:id
// @desc    Get single car listing
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const listing = await CarListing.findById(req.params.id)
      .populate('seller', 'name email phone')
      .populate('dealer', 'name dealerInfo')

    if (!listing) {
      return res.status(404).json({ message: 'Car listing not found' })
    }

    // Increment views
    listing.views += 1
    await listing.save()

    res.json(listing)
  } catch (error) {
    console.error('Get listing error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   POST /api/listings
// @desc    Create new car listing
// @access  Private
router.post('/', auth, [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('make')
    .trim()
    .notEmpty()
    .withMessage('Make is required'),
  body('model')
    .trim()
    .notEmpty()
    .withMessage('Model is required'),
  body('year')
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage('Valid year is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Valid price is required'),
  body('mileage')
    .isInt({ min: 0 })
    .withMessage('Valid mileage is required'),
  body('fuelType')
    .isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'LPG'])
    .withMessage('Valid fuel type is required'),
  body('transmission')
    .isIn(['Manual', 'Automatic'])
    .withMessage('Valid transmission is required'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const listingData = {
      ...req.body,
      seller: req.user.id
    }

    if (req.user.role === 'dealer') {
      listingData.dealer = req.user.id
    }

    const listing = new CarListing(listingData)
    await listing.save()

    const populatedListing = await CarListing.findById(listing._id)
      .populate('seller', 'name email phone')
      .populate('dealer', 'name dealerInfo')

    res.status(201).json(populatedListing)
  } catch (error) {
    console.error('Create listing error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   PUT /api/listings/:id
// @desc    Update car listing
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const listing = await CarListing.findById(req.params.id)

    if (!listing) {
      return res.status(404).json({ message: 'Car listing not found' })
    }

    // Check ownership
    if (listing.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this listing' })
    }

    const updatedListing = await CarListing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('seller', 'name email phone')
     .populate('dealer', 'name dealerInfo')

    res.json(updatedListing)
  } catch (error) {
    console.error('Update listing error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   DELETE /api/listings/:id
// @desc    Delete car listing
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const listing = await CarListing.findById(req.params.id)

    if (!listing) {
      return res.status(404).json({ message: 'Car listing not found' })
    }

    // Check ownership
    if (listing.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing' })
    }

    await CarListing.findByIdAndDelete(req.params.id)

    res.json({ message: 'Car listing deleted successfully' })
  } catch (error) {
    console.error('Delete listing error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   GET /api/listings/featured
// @desc    Get featured car listings
// @access  Public
router.get('/featured/featured', async (req, res) => {
  try {
    const featuredListings = await CarListing.find({ isFeatured: true })
      .populate('seller', 'name email phone')
      .populate('dealer', 'name dealerInfo')
      .limit(6)
      .sort({ createdAt: -1 })

    res.json(featuredListings)
  } catch (error) {
    console.error('Get featured listings error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 