import express from 'express'
import { auth } from '../middleware/auth.js'
import Announcement from '../models/Announcement.js'

const r = express.Router()

r.get('/', async (_req, res) => {
  try {
    const list = await Announcement.find()
      .sort({ createdAt: -1 })
      .limit(10)
    res.json(list)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

r.post('/', auth(['admin', 'trainer']), async (req, res) => {
  try {
    const { title, body, audience } = req.body
    if (!title || !body) return res.status(400).json({ message: 'Missing title or body' })

    const a = await Announcement.create({
      title,
      body,
      audience: audience || 'all',
      createdAt: new Date(),
    })

    res.status(201).json(a)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default r
