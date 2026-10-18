const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:    { type: String, required: true },
  img:     { type: String },
  price:   { type: Number, required: true },
  qty:     { type: Number, required: true, default: 1 },
})

const orderSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [orderItemSchema],
  shippingAddress: {
    name:    { type: String, required: true },
    phone:   { type: String, required: true },
    address: { type: String, required: true },
    city:    { type: String, required: true },
    state:   { type: String, default: 'Bihar' },
    pincode: { type: String, required: true },
  },
  paymentMethod:  { type: String, enum: ['cod', 'razorpay', 'whatsapp'], default: 'cod' },
  paymentStatus:  { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  orderStatus:    { type: String, enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
  totalAmount:    { type: Number, required: true },
  discount:       { type: Number, default: 0 },
  couponCode:     { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('Order', orderSchema)
