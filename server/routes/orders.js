const router = require('express').Router()
const asyncHandler = require('express-async-handler')
const Order = require('../models/Order')
const { protect, admin } = require('../middleware/auth')

// POST /api/orders — authenticated user
router.post('/', protect, asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, totalAmount, discount, couponCode } = req.body
  if (!items || items.length === 0) return res.status(400).json({ message: 'No order items' })
  const order = await Order.create({
    user: req.user._id, items, shippingAddress,
    paymentMethod, totalAmount, discount, couponCode
  })
  res.status(201).json(order)
}))

// GET /api/orders/mine — my orders
router.get('/mine', protect, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json(orders)
}))

// GET /api/orders — admin: all orders
router.get('/', protect, admin, asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email phone').sort({ createdAt: -1 })
  res.json(orders)
}))

// PUT /api/orders/:id — admin: update status
router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!order) return res.status(404).json({ message: 'Order not found' })
  res.json(order)
}))

module.exports = router
