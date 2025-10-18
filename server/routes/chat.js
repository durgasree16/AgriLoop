const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const auth = require('../middleware/auth');

// Get all conversations for current user
router.get('/conversations', auth, async (req, res) => {
  try {
    // Get unique conversations (grouped by other user)
    const messages = await ChatMessage.find({
      $or: [
        { senderId: req.user.id },
        { receiverId: req.user.id }
      ]
    })
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .populate('listingId', 'materialType imageUrl')
      .sort({ createdAt: -1 });

    // Group by conversation partner
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      const partnerId = msg.senderId._id.toString() === req.user.id
        ? msg.receiverId._id.toString()
        : msg.senderId._id.toString();
      
      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partner: msg.senderId._id.toString() === req.user.id 
            ? msg.receiverId 
            : msg.senderId,
          lastMessage: msg,
          listingId: msg.listingId
        });
      }
    });

    const conversations = Array.from(conversationsMap.values());
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get messages for a specific listing
router.get('/listing/:listingId', auth, async (req, res) => {
  try {
    const { listingId } = req.params;

    // Verify listing exists
    const listing = await WasteListing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const messages = await ChatMessage.find({
      listingId,
      $or: [
        { senderId: req.user.id },
        { receiverId: req.user.id }
      ]
    })
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get messages between two users
router.get('/conversation/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await ChatMessage.find({
      $or: [
        { senderId: req.user.id, receiverId: userId },
        { senderId: userId, receiverId: req.user.id }
      ]
    })
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .populate('listingId', 'materialType imageUrl')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Send a new message
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, message, listingId } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ message: 'Receiver and message are required' });
    }

    // Verify receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    // Verify listing if provided
    if (listingId) {
      const listing = await WasteListing.findById(listingId);
      if (!listing) {
        return res.status(404).json({ message: 'Listing not found' });
      }
    }

    const chatMessage = new ChatMessage({
      senderId: req.user.id,
      receiverId,
      message,
      listingId: listingId || null
    });

    await chatMessage.save();
    await chatMessage.populate('senderId', 'fullName email');
    await chatMessage.populate('receiverId', 'fullName email');
    if (listingId) {
      await chatMessage.populate('listingId', 'materialType imageUrl');
    }

    res.status(201).json(chatMessage);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Mark message as read
router.patch('/:messageId/read', auth, async (req, res) => {
  try {
    const message = await ChatMessage.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only receiver can mark as read
    if (message.receiverId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    message.isRead = true;
    await message.save();

    res.json(message);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete a message
router.delete('/:messageId', auth, async (req, res) => {
  try {
    const message = await ChatMessage.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only sender can delete their message
    if (message.senderId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await message.deleteOne();
    res.json({ message: 'Message deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get unread message count
router.get('/unread/count', auth, async (req, res) => {
  try {
    const count = await ChatMessage.countDocuments({
      receiverId: req.user.id,
      isRead: false
    });

    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
