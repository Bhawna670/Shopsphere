const express = require('express');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const router = express.Router();
// Note: authMiddleware is applied to this whole router in server.js

// Helper: get or create the logged-in user's cart, populated with product details
async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

// @route   GET /api/cart
// @desc    Get the current user's cart
router.get('/', async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/cart/items
// @desc    Add a product to the cart (or increase quantity if already present)
router.post('/items', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock.` });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find((item) => item.product.toString() === productId);
    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    await cart.populate('items.product');
    res.status(201).json({ cart });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/cart/items/:productId
// @desc    Update the quantity of one item in the cart
router.put('/items/:productId', async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const item = cart.items.find((i) => i.product.toString() === req.params.productId);
    if (!item) {
      return res.status(404).json({ message: 'Item not in cart.' });
    }

    item.quantity = quantity;
    await cart.save();
    await cart.populate('items.product');
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/cart/items/:productId
// @desc    Remove one item from the cart
router.delete('/items/:productId', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
    await cart.populate('items.product');
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/cart
// @desc    Clear the entire cart
router.delete('/', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: 'Cart cleared.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
