const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const WasteListing = require('../models/WasteListing');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all orders for current user (both as creator and farmer)
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [
        { creatorId: req.user.id },
        { farmerId: req.user.id }
      ]
    })
      .populate('listingId', 'materialType imageUrl')
      .populate('creatorId', 'fullName email phone')
      .populate('farmerId', 'fullName email phone location')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get my orders (creator view)
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ creatorId: req.user.id })
      .populate('listingId', 'materialType imageUrl condition')
      .populate('farmerId', 'fullName phone location')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get orders as farmer (sales)
router.get('/sales', auth, async (req, res) => {
  try {
    const orders = await Order.find({ farmerId: req.user.id })
      .populate('listingId', 'materialType imageUrl')
      .populate('creatorId', 'fullName phone')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single order by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('listingId')
      .populate('creatorId', 'fullName email phone')
      .populate('farmerId', 'fullName email phone location');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is part of this order
    if (
      order.creatorId._id.toString() !== req.user.id &&
      order.farmerId._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create new order
router.post('/', auth, async (req, res) => {
  try {
    const { listingId, quantity, pickupDate } = req.body;

    // Get listing details
    const listing = await WasteListing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (listing.status !== 'available') {
      return res.status(400).json({ message: 'Listing is not available' });
    }

    if (quantity > listing.quantity) {
      return res.status(400).json({ message: 'Insufficient quantity available' });
    }

    // Calculate total price
    const totalPrice = listing.price * quantity;

    // Create order
    const order = new Order({
      listingId,
      creatorId: req.user.id,
      farmerId: listing.farmerId,
      quantity: parseFloat(quantity),
      totalPrice,
      pickupDate: pickupDate || null,
      status: 'pending',
      paymentStatus: 'pending'
    });

    await order.save();

    // Update listing quantity
    listing.quantity -= quantity;
    if (listing.quantity === 0) {
      listing.status = 'sold';
    } else {
      listing.status = 'booked';
    }
    await listing.save();

    // Populate order details before sending response
    await order.populate('listingId', 'materialType imageUrl');
    await order.populate('farmerId', 'fullName phone location');

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update order status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only farmer can update order status
    if (order.farmerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    order.status = status;
    order.updatedAt = Date.now();

    // If order is completed, update farmer earnings
    if (status === 'completed' && order.paymentStatus === 'paid') {
      await User.findByIdAndUpdate(
        order.farmerId,
        { $inc: { totalEarnings: order.totalPrice } }
      );
    }

    // If order is cancelled, restore listing quantity
    if (status === 'cancelled') {
      const listing = await WasteListing.findById(order.listingId);
      if (listing) {
        listing.quantity += order.quantity;
        listing.status = 'available';
        await listing.save();
      }
    }

    await order.save();
    await order.populate('listingId', 'materialType imageUrl');
    await order.populate('farmerId', 'fullName phone location');

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Mark order as paid
router.patch('/:id/pay', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only creator can mark as paid
    if (order.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    order.paymentStatus = 'paid';
    order.updatedAt = Date.now();
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update entire order
router.put('/:id', auth, async (req, res) => {
  try {
    const { quantity, pickupDate, status, paymentStatus } = req.body;
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (
      order.creatorId.toString() !== req.user.id &&
      order.farmerId.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (quantity) order.quantity = quantity;
    if (pickupDate) order.pickupDate = pickupDate;
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    order.updatedAt = Date.now();

    await order.save();
    await order.populate('listingId', 'materialType imageUrl');
    await order.populate('creatorId', 'fullName phone');
    await order.populate('farmerId', 'fullName phone location');

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete order
router.delete('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only creator can delete their orders
    if (order.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Restore listing quantity if order is not completed
    if (order.status !== 'completed') {
      const listing = await WasteListing.findById(order.listingId);
      if (listing) {
        listing.quantity += order.quantity;
        listing.status = 'available';
        await listing.save();
      }
    }

    await order.deleteOne();
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
