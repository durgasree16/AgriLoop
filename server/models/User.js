const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  userType: { type: String, enum: ['farmer', 'creator'], required: true },
  phone: String,
  location: String,
  latitude: Number,
  longitude: Number,
  languagePreference: { type: String, default: 'english' },
  bio: String,
  organization: String,
  category: String,
  avatarUrl: String,
  totalEarnings: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
