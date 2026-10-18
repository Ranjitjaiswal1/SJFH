const router = require('express').Router()
const asyncHandler = require('express-async-handler')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' })
  if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' })
  const user = await User.create({ name, email, password, phone })
  res.status(201).json({
    token: generateToken(user._id),
    user: { _id: user._id, name: user.name, email: user.email, role: user.role }
  })
}))

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }
  res.json({
    token: generateToken(user._id),
    user: { _id: user._id, name: user.name, email: user.email, role: user.role }
  })
}))

module.exports = router
