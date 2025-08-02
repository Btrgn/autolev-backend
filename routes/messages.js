const express = require('express')
const { body, validationResult } = require('express-validator')
const Message = require('../models/Message')
const { auth } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/messages
// @desc    Get user messages
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user.id }, { recipient: req.user.id }]
    })
    .populate('sender', 'name email')
    .populate('recipient', 'name email')
    .sort({ createdAt: -1 })

    res.json(messages)
  } catch (error) {
    console.error('Get messages error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// @route   POST /api/messages
// @desc    Send message
// @access  Private
router.post('/', auth, [
  body('recipient')
    .notEmpty()
    .withMessage('Recipient is required'),
  body('subject')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Subject must be between 1 and 100 characters'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { recipient, subject, message } = req.body

    const newMessage = new Message({
      sender: req.user.id,
      recipient,
      subject,
      message
    })

    await newMessage.save()

    const populatedMessage = await Message.findById(newMessage._id)
      .populate('sender', 'name email')
      .populate('recipient', 'name email')

    res.status(201).json(populatedMessage)
  } catch (error) {
    console.error('Send message error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router 