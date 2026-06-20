const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { adminOnly } = require('../middleware/auth');

const router = express.Router();
// Note: authMiddleware is applied to this whole router in server.js

const FLAT_SHIPPING_FEE = 4.99;

// @route   POST /api/orders
// @desc    Place an order from the current cart (checkout)
router.post('/', async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'card' } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required.' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    // Verify stock and build snapshot line items
    const orderItems = [];
    for (const item of cart.items) {
      const product = item.product;
      if (!product) continue;

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const itemsTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const totalAmount = Number((itemsTotal + FLAT_SHIPPING_FEE).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsTotal: Number(itemsTotal.toFixed(2)),
      shippingFee: FLAT_SHIPPING_FEE,
      totalAmount,
      status: 'paid', // simulated payment success
    });

    // Decrement stock for each purchased product
    await Promise.all(
      orderItems.map((i) =>
        Product.findByIdAndUpdate(i.product, { $inc: { stock: -i.quantity } })
      )
    );

    // Empty the cart now that checkout is complete
    cart.items = [];
    await cart.save();

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/orders/my
// @desc    Get the logged-in user's order history
router.get('/my', async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/orders/:id
// @desc    Get a single order — owner or admin only
router.get('/:id', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/orders
// @desc    Get all orders — admin only (for the dashboard)
router.get('/', adminOnly, async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (e.g. shipped, delivered) — admin only
router.put('/:id/status', adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
