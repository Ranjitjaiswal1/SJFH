const router = require('express').Router()
const asyncHandler = require('express-async-handler')
const Product = require('../models/Product')
const { protect, admin } = require('../middleware/auth')

// GET /api/products — public
router.get('/', asyncHandler(async (req, res) => {
  const { category, search, sort, limit } = req.query
  const filter = {}
  if (category && category !== 'All') filter.category = category
  if (search) filter.name = { $regex: search, $options: 'i' }

  let query = Product.find(filter)
  if (sort === 'price-low')  query = query.sort({ price:  1 })
  else if (sort === 'price-high') query = query.sort({ price: -1 })
  else if (sort === 'rating')     query = query.sort({ rating: -1 })
  else                            query = query.sort({ createdAt: -1 })
  if (limit) query = query.limit(Number(limit))

  const products = await query
  res.json(products)
}))

// GET /api/products/:id — public
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  res.json(product)
}))

// POST /api/products — admin only
router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json(product)
}))

// PUT /api/products/:id — admin only
router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!product) return res.status(404).json({ message: 'Product not found' })
  res.json(product)
}))

// DELETE /api/products/:id — admin only
router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id)
  res.json({ message: 'Product removed' })
}))

module.exports = router
