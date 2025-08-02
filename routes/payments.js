const express = require('express')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const { auth } = require('../middleware/auth')

const router = express.Router()

// @route   POST /api/payments/create-payment-intent
// @desc    Create payment intent
// @access  Private
router.post('/create-payment-intent', auth, async (req, res) => {
  try {
    const { amount, currency = 'gbp', description } = req.body

    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      description,
      metadata: {
        userId: req.user.id
      }
    })

    res.json({
      clientSecret: paymentIntent.client_secret
    })
  } catch (error) {
    console.error('Create payment intent error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   POST /api/payments/confirm
// @desc    Confirm payment
// @access  Private
router.post('/confirm', auth, async (req, res) => {
  try {
    const { paymentIntentId } = req.body

    if (!paymentIntentId) {
      return res.status(400).json({ message: 'Payment intent ID is required' })
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status === 'succeeded') {
      res.json({ 
        success: true, 
        message: 'Payment successful' 
      })
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Payment failed' 
      })
    }
  } catch (error) {
    console.error('Confirm payment error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 