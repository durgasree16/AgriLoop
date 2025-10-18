const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const WasteListing = require('../models/WasteListing');
const auth = require('../middleware/auth');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function(req, file, cb) {
    cb(null, 'listing-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Get all available listings
router.get('/', auth, async (req, res) => {
  try {
    const listings = await WasteListing.find({ status: 'available' })
      .populate('farmerId', 'fullName phone location')
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get listings by farmer
router.get('/my-listings', auth, async (req, res) => {
  try {
    const listings = await WasteListing.find({ farmerId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create new listing
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { materialType, quantity, condition, price, description, location } = req.body;
    
    const listing = new WasteListing({
      farmerId: req.user.id,
      materialType,
      quantity: parseFloat(quantity),
      condition,
      price: parseFloat(price),
      description,
      location,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null
    });

    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete listing
router.delete('/:id', auth, async (req, res) => {
  try {
    const listing = await WasteListing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (listing.farmerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await listing.deleteOne();
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
