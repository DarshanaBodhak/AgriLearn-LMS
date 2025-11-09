import dotenv from 'dotenv'
dotenv.config()

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from './db.js'
import User from '../models/User.js'
import Course from '../models/Course.js'

async function run() {
  try {
    const uri = process.env.MONGO_URI
    if (!uri) throw new Error('MONGO_URI missing in .env')

    await connectDB(uri)
    console.log('→ Connected. Clearing collections…')

    await Promise.all([User.deleteMany({}), Course.deleteMany({})])

    console.log('→ Inserting seed users…')
    const adminPwd = await bcrypt.hash('admin123', 10)
    const trainerPwd = await bcrypt.hash('trainer123', 10)

    const [admin, trainer] = await User.create([
      { name: 'Admin', email: 'admin@krushi.org', passwordHash: adminPwd, role: 'admin' },
      { name: 'Trainer', email: 'trainer@krushi.org', passwordHash: trainerPwd, role: 'trainer' },
    ])

    console.log('→ Inserting demo courses…')
    const courses = [
      {
        title: 'Sustainable Farming 101',
        description: 'Basics of soil health, water management, and crop rotation.',
        category: 'Agriculture',
        trainer: trainer._id,
        lessons: [
          { title: 'Intro to Soil Health', type: 'link', url: 'https://example.com/soil', durationMin: 10 },
          { title: 'Water Management PDF', type: 'pdf', url: 'https://example.com/water.pdf', durationMin: 5 },
          { title: 'Crop Rotation Video', type: 'video', url: 'https://example.com/video', durationMin: 12 },
        ],
        isPublished: true,
      },
      {
        title: 'Organic Pest Control',
        description: 'Learn safe and effective organic methods to manage farm pests.',
        category: 'Crop Protection',
        trainer: trainer._id,
        lessons: [
          { title: 'Intro to Pest Identification', type: 'video', url: 'https://example.com/pests', durationMin: 8 },
          { title: 'Natural Sprays Guide', type: 'pdf', url: 'https://example.com/sprays.pdf', durationMin: 6 },
        ],
        isPublished: true,
      },
      {
        title: 'Water Conservation Techniques',
        description: 'Methods of rainwater harvesting, drip irrigation, and soil moisture retention.',
        category: 'Water Management',
        trainer: trainer._id,
        lessons: [
          { title: 'Rainwater Harvesting', type: 'link', url: 'https://example.com/rainwater', durationMin: 9 },
          { title: 'Drip Irrigation Basics', type: 'video', url: 'https://example.com/drip', durationMin: 7 },
        ],
        isPublished: true,
      },
      {
        title: 'Smart Farming with IoT',
        description: 'Explore technology-based approaches for precision agriculture.',
        category: 'Technology',
        trainer: trainer._id,
        lessons: [
          { title: 'Intro to Sensors', type: 'video', url: 'https://example.com/sensors', durationMin: 10 },
          { title: 'Using Data in Farming', type: 'pdf', url: 'https://example.com/data.pdf', durationMin: 8 },
        ],
        isPublished: true,
      },
      {
        title: 'Composting and Waste Management',
        description: 'Turn organic waste into valuable compost and reduce farm waste.',
        category: 'Sustainability',
        trainer: trainer._id,
        lessons: [
          { title: 'Composting Basics', type: 'link', url: 'https://example.com/compost', durationMin: 6 },
          { title: 'Vermicomposting', type: 'video', url: 'https://example.com/vermi', durationMin: 5 },
        ],
        isPublished: true,
      },
      {
        title: 'Agri-Entrepreneurship Essentials',
        description: 'Learn to turn your agricultural knowledge into a successful business venture.',
        category: 'Entrepreneurship',
        trainer: trainer._id,
        lessons: [
          { title: 'Basics of Agri Startups', type: 'video', url: 'https://example.com/startup', durationMin: 10 },
          { title: 'Funding & Marketing', type: 'link', url: 'https://example.com/funding', durationMin: 7 },
        ],
        isPublished: true,
      },
    ]

    await Course.insertMany(courses)

    console.log('✅ Seeded successfully!')
  } catch (err) {
    console.error('❌ Seed failed:', err.message)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
    console.log('↩︎ DB connection closed.')
  }
}

run()
