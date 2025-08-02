const express = require('express')
const multer = require('multer')
const cloudinary = require('cloudinary').v2
const { auth } = require('../middleware/auth')

const router = express.Router()

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'), false)
    }
  }
})

// @route   POST /api/upload/single
// @desc    Upload single image
// @access  Private
router.post('/single', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' })
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'autolev',
          resource_type: 'auto'
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      )

      stream.end(req.file.buffer)
    })

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Upload failed' })
  }
})

// @route   POST /api/upload/multiple
// @desc    Upload multiple images
// @access  Private
router.post('/multiple', auth, upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No image files provided' })
    }

    const uploadPromises = req.files.map(file => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'autolev',
            resource_type: 'auto'
          },
          (error, result) => {
            if (error) reject(error)
            else resolve(result)
          }
        )

        stream.end(file.buffer)
      })
    })

    const results = await Promise.all(uploadPromises)

    const uploadedImages = results.map(result => ({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height
    }))

    res.json(uploadedImages)
  } catch (error) {
    console.error('Multiple upload error:', error)
    res.status(500).json({ message: 'Upload failed' })
  }
})

// @route   DELETE /api/upload/:publicId
// @desc    Delete image from Cloudinary
// @access  Private
router.delete('/:publicId', auth, async (req, res) => {
  try {
    const { publicId } = req.params

    const result = await cloudinary.uploader.destroy(publicId)

    if (result.result === 'ok') {
      res.json({ message: 'Image deleted successfully' })
    } else {
      res.status(400).json({ message: 'Failed to delete image' })
    }
  } catch (error) {
    console.error('Delete image error:', error)
    res.status(500).json({ message: 'Delete failed' })
  }
})

module.exports = router 