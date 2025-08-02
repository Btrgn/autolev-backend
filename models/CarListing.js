const mongoose = require('mongoose')

const carListingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be longer than 100 characters']
  },
  make: {
    type: String,
    required: [true, 'Make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required'],
    min: [0, 'Mileage cannot be negative']
  },
  fuelType: {
    type: String,
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid'],
    required: [true, 'Fuel type is required']
  },
  transmission: {
    type: String,
    enum: ['Manual', 'Automatic', 'Semi-Automatic'],
    required: [true, 'Transmission is required']
  },
  engineSize: {
    type: String,
    trim: true
  },
  color: {
    type: String,
    trim: true
  },
  doors: {
    type: Number,
    min: [2, 'Minimum 2 doors'],
    max: [5, 'Maximum 5 doors']
  },
  seats: {
    type: Number,
    min: [2, 'Minimum 2 seats'],
    max: [9, 'Maximum 9 seats']
  },
  description: {
    type: String,
    maxlength: [2000, 'Description cannot be longer than 2000 characters']
  },
  features: [{
    type: String,
    trim: true
  }],
  images: [{
    url: String,
    publicId: String
  }],
  mainImage: {
    type: String
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  postcode: {
    type: String,
    trim: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dealer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  favorites: {
    type: Number,
    default: 0
  },
  contactPhone: String,
  contactEmail: String,
  motExpiry: Date,
  taxExpiry: Date,
  serviceHistory: {
    type: String,
    enum: ['Full Service History', 'Partial Service History', 'No Service History']
  },
  numberOfOwners: {
    type: Number,
    min: [1, 'Minimum 1 owner']
  },
  exteriorCondition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor']
  },
  interiorCondition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor']
  },
  category: {
    type: String,
    enum: ['Hatchback', 'Saloon', 'Estate', 'SUV', 'MPV', 'Convertible', 'Coupe', 'Van', 'Pickup']
  },
  bodyType: {
    type: String,
    trim: true
  },
  emissions: {
    type: Number
  },
  insuranceGroup: {
    type: String
  },
  roadTax: {
    type: Number
  },
  mpg: {
    urban: Number,
    extraUrban: Number,
    combined: Number
  },
  performance: {
    topSpeed: Number,
    acceleration: Number
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    wheelbase: Number
  },
  weight: {
    type: Number
  },
  bootSpace: {
    type: Number
  },
  safetyRating: {
    type: String
  },
  warranty: {
    type: String
  },
  financeAvailable: {
    type: Boolean,
    default: false
  },
  partExchange: {
    type: Boolean,
    default: false
  },
  deliveryAvailable: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
})

// Index for search
carListingSchema.index({
  title: 'text',
  make: 'text',
  model: 'text',
  description: 'text'
})

// Virtual for formatted price
carListingSchema.virtual('formattedPrice').get(function() {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(this.price)
})

// Virtual for formatted mileage
carListingSchema.virtual('formattedMileage').get(function() {
  return new Intl.NumberFormat('en-GB').format(this.mileage)
})

// Method to increment views
carListingSchema.methods.incrementViews = function() {
  this.views += 1
  return this.save()
}

// Method to toggle favorite
carListingSchema.methods.toggleFavorite = function(userId) {
  const index = this.favorites.indexOf(userId)
  if (index > -1) {
    this.favorites.splice(index, 1)
  } else {
    this.favorites.push(userId)
  }
  return this.save()
}

// Ensure virtual fields are serialized
carListingSchema.set('toJSON', { virtuals: true })
carListingSchema.set('toObject', { virtuals: true })

module.exports = mongoose.model('CarListing', carListingSchema) 