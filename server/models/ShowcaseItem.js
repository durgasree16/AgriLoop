const mongoose = require('mongoose');

const showcaseItemSchema = new mongoose.Schema({
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  imageUrl: String,
  materialsUsed: String,
  likesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ShowcaseItem', showcaseItemSchema);
