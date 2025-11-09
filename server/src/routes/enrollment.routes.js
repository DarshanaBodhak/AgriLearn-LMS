import { Router } from 'express'
import { auth } from '../middleware/auth.js'
import Enrollment from '../models/Enrollment.js'
import Course from '../models/Course.js'

const router = Router()

// Enroll current user in a course
router.post('/', auth(['learner', 'trainer', 'admin']), async (req, res) => {
  try {
    const { courseId } = req.body
    if (!courseId) return res.status(400).json({ message: 'courseId is required' })

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: 'Course not found' })

    const exists = await Enrollment.findOne({ user: req.user.id, course: courseId })
    if (exists) return res.status(400).json({ message: 'Already enrolled' })

    const enroll = await Enrollment.create({ user: req.user.id, course: courseId })
    res.json({ message: 'Enrolled successfully', enroll })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// My enrollments (populated with course)
router.get('/my', auth(['learner', 'trainer', 'admin']), async (req, res) => {
  const list = await Enrollment.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .populate('course', 'title description thumbnail')
  res.json(list)
})

// Enrollment status for current user & a course
router.get('/status/:courseId', auth(['learner', 'trainer', 'admin']), async (req, res) => {
  const { courseId } = req.params
  const enrolled = await Enrollment.exists({ user: req.user.id, course: courseId })
  res.json({ enrolled: !!enrolled })
})


// GET /api/enrollments/trainer/stats
router.get('/trainer/stats', auth(['trainer', 'admin']), async (req, res) => {
  const courseIds = await Course.find({ trainer: req.user.id }).distinct('_id')
  const enrollmentsCount = await Enrollment.countDocuments({ course: { $in: courseIds } })
  const uniqueLearners = (await Enrollment.distinct('user', { course: { $in: courseIds } })).length
  res.json({ courses: courseIds.length, enrollments: enrollmentsCount, learners: uniqueLearners })
})

// GET /api/enrollments/trainer/recent
router.get('/trainer/recent', auth(['trainer', 'admin']), async (req, res) => {
  const courseIds = await Course.find({ trainer: req.user.id }).distinct('_id')
  const list = await Enrollment.find({ course: { $in: courseIds } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('course', 'title')
    .populate('user', 'name email')
  res.json(list)
})

export default router
