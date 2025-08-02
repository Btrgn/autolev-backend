const express = require('express')
const axios = require('axios')
const { auth } = require('../middleware/auth')

const router = express.Router()

// @route   POST /api/car-check
// @desc    Check car history
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { registrationNumber } = req.body

    if (!registrationNumber) {
      return res.status(400).json({ message: 'Registration number is required' })
    }

    // This is a mock implementation
    // In production, you would integrate with a real car check API
    const mockResult = {
      registrationNumber,
      make: 'BMW',
      model: '3 Series',
      year: '2021',
      color: 'White',
      engineSize: '2.0L',
      fuelType: 'Petrol',
      transmission: 'Automatic',
      motExpiry: '2025-06-15',
      taxExpiry: '2025-12-31',
      numberOfOwners: 1,
      stolen: false,
      writtenOff: false,
      outstandingFinance: false,
      mileage: '15,000',
      lastV5Issued: '2021-03-15',
      imported: false,
      exported: false,
      scrapped: false,
      sorn: false,
      motHistory: [
        { date: '2024-06-15', result: 'PASS', mileage: '15,000' },
        { date: '2023-06-15', result: 'PASS', mileage: '8,000' }
      ]
    }

    res.json(mockResult)
  } catch (error) {
    console.error('Car check error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 