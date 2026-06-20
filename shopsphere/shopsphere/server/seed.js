// Populates the database with a demo admin account and sample products.
// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear headphones with active noise cancellation and 30-hour battery life.',
    price: 129.99,
    category: 'Electronics',
    image: 'https://via.placeholder.com/400x400?text=Headphones',
    stock: 25,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'Compact 75% mechanical keyboard with hot-swappable switches and RGB backlight.',
    price: 89.5,
    category: 'Electronics',
    image: 'https://via.placeholder.com/400x400?text=Keyboard',
    stock: 40,
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Hand-glazed ceramic dripper and carafe set for slow-brewed coffee.',
    price: 42.0,
    category: 'Home',
    image: 'https://via.placeholder.com/400x400?text=Coffee+Set',
    stock: 15,
  },
  {
    name: 'Minimalist Canvas Backpack',
    description: 'Water-resistant canvas backpack with a padded 15" laptop sleeve.',
    price: 58.75,
    category: 'Accessories',
    image: 'https://via.placeholder.com/400x400?text=Backpack',
    stock: 30,
  },
  {
    name: 'Adjustable Standing Desk Converter',
    description: 'Sit-to-stand desktop converter with gas-spring height adjustment.',
    price: 174.0,
    category: 'Furniture',
    image: 'https://via.placeholder.com/400x400?text=Desk+Converter',
    stock: 10,
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-walled insulated bottle, keeps drinks cold for 24 hours.',
    price: 24.99,
    category: 'Accessories',
    image: 'https://via.placeholder.com/400x400?text=Water+Bottle',
    stock: 60,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Product.deleteMany({});
    console.log('Cleared existing products.');

    let admin = await User.findOne({ email: 'admin@shopsphere.com' });
    if (!admin) {
      admin = await User.create({
        name: 'ShopSphere Admin',
        email: 'admin@shopsphere.com',
        password: 'admin1234', // demo only — change in production
        role: 'admin',
      });
      console.log('Created demo admin account (admin@shopsphere.com / admin1234)');
    } else {
      console.log('Demo admin account already exists.');
    }

    const productsWithOwner = sampleProducts.map((p) => ({ ...p, createdBy: admin._id }));
    await Product.insertMany(productsWithOwner);
    console.log(`Inserted ${productsWithOwner.length} sample products.`);

    console.log('Seeding complete ✓');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
