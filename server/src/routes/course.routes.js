// server/src/routes/course.routes.js
import { Router } from 'express'
import Course from '../models/Course.js'
import { auth } from '../middleware/auth.js'

const r = Router()

/**
 * GET /api/courses
 * Public catalog with optional filters: ?search=&category=&level=&sort=rating|popular|new
 */
r.get('/', async (req, res) => {
  const { search, category, level, sort } = req.query

  const where = { isPublished: true }
  if (category) where.category = category
  if (level) where.level = level
  if (search) where.title = { $regex: search, $options: 'i' }

  let q = Course.find(where)
    .select('title description category thumbnail ratingAvg ratingCount totalMinutes level price trainer createdAt')

  if (sort === 'rating') q = q.sort({ ratingAvg: -1, ratingCount: -1 })
  else if (sort === 'popular') q = q.sort({ ratingCount: -1 })
  else q = q.sort({ createdAt: -1 }) // default: newest

  const rows = await q.limit(24)
  res.json(rows)
})

/**
 * GET /api/courses/mine
 * Trainer/Admin: list my courses
 */
r.get('/mine', auth(['trainer', 'admin']), async (req, res) => {
  const items = await Course.find({ trainer: req.user.id })
    .select('title description thumbnail isPublished createdAt')
    .sort({ createdAt: -1 })
  res.json(items)
})

/**
 * GET /api/courses/:id
 * Public: course detail (can include unpublished if needed; keep as-is for now)
 */
r.get('/:id', async (req, res) => {
  const c = await Course.findById(req.params.id)
  if (!c) return res.status(404).json({ message: 'Not found' })
  res.json(c)
})

/**
 * POST /api/courses
 * Trainer/Admin: create course
 */
r.post('/', auth(['admin', 'trainer']), async (req, res) => {
  const payload = { ...req.body, trainer: req.user.id }
  const c = await Course.create(payload)
  res.status(201).json(c)
})

/**
 * PUT /api/courses/:id
 * Trainer can update ONLY their own course; Admin can update any
 */
r.put('/:id', auth(['admin', 'trainer']), async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) return res.status(404).json({ message: 'Course not found' })

  if (req.user.role !== 'admin' && String(course.trainer) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Not allowed: own course only' })
  }

  Object.assign(course, req.body)
  await course.save()
  res.json(course)
})

/**
 * DELETE /api/courses/:id
 * Trainer can delete ONLY their own course; Admin can delete any
 */
r.delete('/:id', auth(['admin', 'trainer']), async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) return res.status(404).json({ message: 'Course not found' })

  if (req.user.role !== 'admin' && String(course.trainer) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Not allowed: own course only' })
  }

  await course.deleteOne()
  res.json({ message: 'Course deleted successfully' })
})

export default r
