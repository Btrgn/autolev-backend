const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const User = require('../models/User')
const CarListing = require('../models/CarListing')

const users = [
  {
    name: 'Admin User',
    email: 'admin@autolev.co.uk',
    password: 'admin123',
    role: 'admin',
    isVerified: true
  },
  {
    name: 'Premium Motors',
    email: 'dealer@autolev.co.uk',
    password: 'password123',
    role: 'dealer',
    phone: '+44712345678',
    isVerified: true,
    dealerInfo: {
      companyName: 'Premium Motors',
      address: '123 High Street',
      city: 'London',
      postcode: 'SW1A 1AA',
      phone: '+44712345678',
      website: 'https://premiummotors.co.uk',
      description: 'Premium car dealership in London',
      isVerified: true
    }
  },
  {
    name: 'City Cars',
    email: 'citycars@autolev.co.uk',
    password: 'password123',
    role: 'dealer',
    phone: '+44723456789',
    isVerified: true,
    dealerInfo: {
      companyName: 'City Cars',
      address: '456 Market Street',
      city: 'Manchester',
      postcode: 'M1 1AA',
      phone: '+44723456789',
      website: 'https://citycars.co.uk',
      description: 'Quality used cars in Manchester',
      isVerified: true
    }
  },
  {
    name: 'John Smith',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
    phone: '+44734567890'
  }
]

const carListings = [
  {
    title: 'BMW 3 Series 320i M Sport',
    make: 'BMW',
    model: '3 Series',
    year: 2021,
    price: 25000,
    mileage: 15000,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    engineSize: '2.0L',
    color: 'Alpine White',
    doors: 4,
    seats: 5,
    description: 'Excellent condition BMW 3 Series with full service history. One owner from new.',
    features: ['Leather Seats', 'Satellite Navigation', 'Bluetooth', 'Parking Sensors', 'Heated Seats'],
    location: 'London',
    postcode: 'SW1A 1AA',
    serviceHistory: 'Full Service History',
    numberOfOwners: 1,
    exteriorCondition: 'Excellent',
    interiorCondition: 'Excellent',
    category: 'Saloon',
    contactPhone: '+44712345678',
    contactEmail: 'dealer@autolev.co.uk',
    motExpiry: new Date('2025-06-15'),
    taxExpiry: new Date('2025-12-31'),
    isFeatured: true,
    isVerified: true,
    images: [
      { url: 'https://picsum.photos/800/600?random=1', publicId: 'bmw-1' },
      { url: 'https://picsum.photos/800/600?random=2', publicId: 'bmw-2' },
      { url: 'https://picsum.photos/800/600?random=3', publicId: 'bmw-3' }
    ],
    mainImage: 'https://picsum.photos/800/600?random=1'
  },
  {
    title: 'Audi A4 2.0 TDI S Line',
    make: 'Audi',
    model: 'A4',
    year: 2020,
    price: 22000,
    mileage: 25000,
    fuelType: 'Diesel',
    transmission: 'Manual',
    engineSize: '2.0L',
    color: 'Phantom Black',
    doors: 4,
    seats: 5,
    description: 'Stunning Audi A4 in excellent condition. Full service history and low mileage.',
    features: ['Leather Seats', 'Satellite Navigation', 'Bluetooth', 'Parking Sensors', 'Cruise Control'],
    location: 'Manchester',
    postcode: 'M1 1AA',
    serviceHistory: 'Full Service History',
    numberOfOwners: 1,
    exteriorCondition: 'Excellent',
    interiorCondition: 'Excellent',
    category: 'Saloon',
    contactPhone: '+44723456789',
    contactEmail: 'citycars@autolev.co.uk',
    motExpiry: new Date('2025-08-20'),
    taxExpiry: new Date('2025-12-31'),
    isFeatured: true,
    isVerified: true,
    images: [
      { url: 'https://picsum.photos/800/600?random=4', publicId: 'audi-1' },
      { url: 'https://picsum.photos/800/600?random=5', publicId: 'audi-2' },
      { url: 'https://picsum.photos/800/600?random=6', publicId: 'audi-3' }
    ],
    mainImage: 'https://picsum.photos/800/600?random=4'
  },
  {
    title: 'Mercedes C-Class C200 AMG Line',
    make: 'Mercedes',
    model: 'C-Class',
    year: 2022,
    price: 32000,
    mileage: 8000,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    engineSize: '2.0L',
    color: 'Obsidian Black',
    doors: 4,
    seats: 5,
    description: 'Nearly new Mercedes C-Class with AMG styling. Low mileage and excellent condition.',
    features: ['Leather Seats', 'Satellite Navigation', 'Bluetooth', 'Parking Sensors', 'Heated Seats', 'Panoramic Roof'],
    location: 'Birmingham',
    postcode: 'B1 1AA',
    serviceHistory: 'Full Service History',
    numberOfOwners: 1,
    exteriorCondition: 'Excellent',
    interiorCondition: 'Excellent',
    category: 'Saloon',
    contactPhone: '+44734567890',
    contactEmail: 'john@example.com',
    motExpiry: new Date('2026-03-10'),
    taxExpiry: new Date('2025-12-31'),
    isFeatured: true,
    isVerified: true,
    images: [
      { url: 'https://picsum.photos/800/600?random=7', publicId: 'mercedes-1' },
      { url: 'https://picsum.photos/800/600?random=8', publicId: 'mercedes-2' },
      { url: 'https://picsum.photos/800/600?random=9', publicId: 'mercedes-3' }
    ],
    mainImage: 'https://picsum.photos/800/600?random=7'
  },
  {
    title: 'Volkswagen Golf 2.0 TDI GTD',
    make: 'Volkswagen',
    model: 'Golf',
    year: 2019,
    price: 18000,
    mileage: 35000,
    fuelType: 'Diesel',
    transmission: 'Manual',
    engineSize: '2.0L',
    color: 'Pure White',
    doors: 5,
    seats: 5,
    description: 'Great condition VW Golf GTD with excellent fuel economy and performance.',
    features: ['Leather Seats', 'Satellite Navigation', 'Bluetooth', 'Parking Sensors', 'Cruise Control'],
    location: 'London',
    postcode: 'SW1A 1AA',
    serviceHistory: 'Full Service History',
    numberOfOwners: 2,
    exteriorCondition: 'Good',
    interiorCondition: 'Good',
    category: 'Hatchback',
    contactPhone: '+44712345678',
    contactEmail: 'dealer@autolev.co.uk',
    motExpiry: new Date('2025-05-15'),
    taxExpiry: new Date('2025-12-31'),
    isVerified: true,
    images: [
      { url: 'https://picsum.photos/800/600?random=10', publicId: 'vw-1' },
      { url: 'https://picsum.photos/800/600?random=11', publicId: 'vw-2' }
    ],
    mainImage: 'https://picsum.photos/800/600?random=10'
  },
  {
    title: 'Ford Focus 1.5 EcoBoost ST-Line',
    make: 'Ford',
    model: 'Focus',
    year: 2020,
    price: 16000,
    mileage: 28000,
    fuelType: 'Petrol',
    transmission: 'Manual',
    engineSize: '1.5L',
    color: 'Magnetic Grey',
    doors: 5,
    seats: 5,
    description: 'Excellent Ford Focus with ST-Line styling. Great family car with good economy.',
    features: ['Cloth Seats', 'Satellite Navigation', 'Bluetooth', 'Parking Sensors', 'Cruise Control'],
    location: 'Manchester',
    postcode: 'M1 1AA',
    serviceHistory: 'Full Service History',
    numberOfOwners: 1,
    exteriorCondition: 'Good',
    interiorCondition: 'Good',
    category: 'Hatchback',
    contactPhone: '+44723456789',
    contactEmail: 'citycars@autolev.co.uk',
    motExpiry: new Date('2025-07-20'),
    taxExpiry: new Date('2025-12-31'),
    isVerified: true,
    images: [
      { url: 'https://picsum.photos/800/600?random=12', publicId: 'ford-1' },
      { url: 'https://picsum.photos/800/600?random=13', publicId: 'ford-2' }
    ],
    mainImage: 'https://picsum.photos/800/600?random=12'
  }
]

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/autolev', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('✅ Connected to MongoDB')

    // Clear existing data
    await User.deleteMany({})
    await CarListing.deleteMany({})
    console.log('🗑️ Existing data has been cleared')

    // Create users
    const createdUsers = []
    for (const userData of users) {
      const user = new User(userData)
      await user.save()
      createdUsers.push(user)
      console.log(`✅ User created: ${user.name}`)
    }

    // Create car listings
    for (const listingData of carListings) {
      // Assign seller based on dealer or user
      if (listingData.contactEmail === 'dealer@autolev.co.uk') {
        listingData.seller = createdUsers.find(u => u.email === 'dealer@autolev.co.uk')._id
        listingData.dealer = listingData.seller
      } else if (listingData.contactEmail === 'citycars@autolev.co.uk') {
        listingData.seller = createdUsers.find(u => u.email === 'citycars@autolev.co.uk')._id
        listingData.dealer = listingData.seller
      } else {
        listingData.seller = createdUsers.find(u => u.email === 'john@example.com')._id
      }

      const listing = new CarListing(listingData)
      await listing.save()
      console.log(`✅ Car listing created: ${listing.title}`)
    }

    console.log('🎉 Database has been populated successfully!')
    console.log('\n📋 Test accounts:')
    console.log('Admin: admin@autolev.co.uk / admin123')
    console.log('Dealer 1: dealer@autolev.co.uk / password123')
    console.log('Dealer 2: citycars@autolev.co.uk / password123')
    console.log('User: john@example.com / password123')

  } catch (error) {
    console.error('❌ Error populating database:', error)
  } finally {
    await mongoose.disconnect()
    console.log('🔌 Disconnected from MongoDB')
  }
}

seedDatabase() 