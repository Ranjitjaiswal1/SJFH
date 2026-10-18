const router = require('express').Router()
const asyncHandler = require('express-async-handler')
const Enquiry = require('../models/Enquiry')
const { protect, admin } = require('../middleware/auth')

// POST /api/enquiries — public
router.post('/', asyncHandler(async (req, res) => {
  const { name, phone, message } = req.body
  if (!name || !phone || !message) return res.status(400).json({ message: 'All fields required' })
  const enquiry = await Enquiry.create({ name, phone, message })
  res.status(201).json({ message: 'Enquiry submitted', enquiry })
}))

// GET /api/enquiries — admin only
router.get('/', protect, admin, asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 })
  res.json(enquiries)
}))

// PUT /api/enquiries/:id — admin mark read/replied
router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
  res.json(enquiry)
}))

module.exports = router
