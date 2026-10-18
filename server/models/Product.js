const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  desc:          { type: String, default: '' },
  price:         { type: Number, required: true },
  originalPrice: { type: Number },
  img:           { type: String, default: '' },
  images:        [{ type: String }],
  category:      { type: String, enum: ['Bed', 'Sofa', 'Almirah', 'Table', 'Other'], default: 'Other' },
  rating:        { type: Number, default: 4.5, min: 0, max: 5 },
  reviews:       { type: Number, default: 0 },
  stock:         { type: Number, default: 10 },
  delivery:      { type: String, default: '3-5 days' },
  isFeatured:    { type: Boolean, default: false },
  isTrending:    { type: Boolean, default: false },
}, { timestamps: true })

module.exports = mongoose.model('Product', productSchema)
