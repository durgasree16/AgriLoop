const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ShowcaseItem = require('../models/ShowcaseItem');
const auth = require('../middleware/auth');
const fs = require('fs');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const dir = './uploads/showcase/';
    if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function(req, file, cb) {
    cb(null, 'showcase-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function(req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed!'));
  }
});

// Get all showcase items
router.get('/', async (req, res) => {
  try {
    const showcaseItems = await ShowcaseItem.find()
      .populate('creatorId', 'fullName organization category')
      .sort({ createdAt: -1 });

    res.json(showcaseItems);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get my showcase items
router.get('/my-showcase', auth, async (req, res) => {
  try {
    const showcaseItems = await ShowcaseItem.find({ creatorId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(showcaseItems);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get showcase items by creator ID
router.get('/creator/:creatorId', async (req, res) => {
  try {
    const showcaseItems = await ShowcaseItem.find({ creatorId: req.params.creatorId })
      .populate('creatorId', 'fullName organization category')
      .sort({ createdAt: -1 });

    res.json(showcaseItems);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single showcase item by ID
router.get('/:id', async (req, res) => {
  try {
    const showcaseItem = await ShowcaseItem.findById(req.params.id)
      .populate('creatorId', 'fullName organization category email phone');

    if (!showcaseItem) {
      return res.status(404).json({ message: 'Showcase item not found' });
    }

    res.json(showcaseItem);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create new showcase item
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, materialsUsed } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const showcaseItem = new ShowcaseItem({
      creatorId: req.user.id,
      title,
      description: description || '',
      materialsUsed: materialsUsed || '',
      imageUrl: req.file ? `/uploads/showcase/${req.file.filename}` : null
    });

    await showcaseItem.save();
    await showcaseItem.populate('creatorId', 'fullName organization category');

    res.status(201).json(showcaseItem);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update showcase item
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, materialsUsed } = req.body;
    
    const showcaseItem = await ShowcaseItem.findById(req.params.id);
    
    if (!showcaseItem) {
      return res.status(404).json({ message: 'Showcase item not found' });
    }

    // Check authorization
    if (showcaseItem.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update fields
    if (title) showcaseItem.title = title;
    if (description) showcaseItem.description = description;
    if (materialsUsed) showcaseItem.materialsUsed = materialsUsed;
    
    // Update image if new one uploaded
    if (req.file) {
      // Delete old image if exists
      if (showcaseItem.imageUrl) {
        const oldImagePath = '.' + showcaseItem.imageUrl;
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      showcaseItem.imageUrl = `/uploads/showcase/${req.file.filename}`;
    }

    await showcaseItem.save();
    await showcaseItem.populate('creatorId', 'fullName organization category');

    res.json(showcaseItem);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Like/Unlike showcase item
router.post('/:id/like', auth, async (req, res) => {
  try {
    const showcaseItem = await ShowcaseItem.findById(req.params.id);
    
    if (!showcaseItem) {
      return res.status(404).json({ message: 'Showcase item not found' });
    }

    // Toggle like (increment or decrement)
    // In a real app, you'd track who liked what in a separate collection
    showcaseItem.likesCount += 1;
    await showcaseItem.save();

    res.json(showcaseItem);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete showcase item
router.delete('/:id', auth, async (req, res) => {
  try {
    const showcaseItem = await ShowcaseItem.findById(req.params.id);
    
    if (!showcaseItem) {
      return res.status(404).json({ message: 'Showcase item not found' });
    }

    // Check authorization
    if (showcaseItem.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete associated image file
    if (showcaseItem.imageUrl) {
      const imagePath = '.' + showcaseItem.imageUrl;
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await showcaseItem.deleteOne();
    res.json({ message: 'Showcase item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get top showcase items (most liked)
router.get('/top/liked', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const showcaseItems = await ShowcaseItem.find()
      .populate('creatorId', 'fullName organization category')
      .sort({ likesCount: -1 })
      .limit(limit);

    res.json(showcaseItems);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
