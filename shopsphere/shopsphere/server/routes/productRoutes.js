const express = require('express');
const Product = require('../models/Product');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/products
// @desc    Browse products — supports ?search=&category=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    const query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (category) {
      query.category = category;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      totalResults: total,
    });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/products/categories
// @desc    Return the distinct list of categories for filters
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/products/:id
// @desc    Get a single product's details
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/products
// @desc    Create a product — admin only
router.post('/', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const { name, description, price, category, image, stock } = req.body;
    const product = await Product.create({
      name,
      description,
      price,
      category,
      image,
      stock,
      createdBy: req.user._id,
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product (e.g. price, stock) — admin only
router.put('/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/products/:id
// @desc    Remove a product — admin only
router.delete('/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
