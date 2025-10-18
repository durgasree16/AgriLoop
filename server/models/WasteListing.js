const mongoose = require('mongoose');

const wasteListingSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  materialType: { type: String, required: true },
  quantity: { type: Number, required: true },
  condition: { type: String, enum: ['cleaned', 'raw'], required: true },
  price: { type: Number, required: true },
  description: String,
  imageUrl: String,
  location: { type: String, required: true },
  latitude: Number,
  longitude: Number,
  status: { type: String, enum: ['available', 'booked', 'sold'], default: 'available' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WasteListing', wasteListingSchema);
