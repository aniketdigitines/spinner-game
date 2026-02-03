const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcryptjs = require('bcryptjs');
const { generateJwtToken } = require('../utils/jwt');

// Registration route
/**
 * Request body:
 * {
 *   "phone": String,
 *   "password": String
 * }
 */
router.post('/register', async (req, res) => {
  const { phone, password, inviteCode } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ message: 'Phone and password required' });
  }
  try {
    const existingUser = await User.findOne({ username: phone });
    if (existingUser) {
      return res.status(409).json({ message: 'Phone already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await User.create({
      username: phone,
      password: hashedPassword,
      walletBalance: 50, // Small welcome bonus instead of 100k
    });

    const token = generateJwtToken({ id: user._id, username: user.username });

    res.status(201).json({
      message: 'Registered successfully',
      userId: user._id,
      token,
      walletBalance: user.walletBalance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login route
/**
 * Request body:
 * {
 *   "phone": String,
 *   "password": String
 * }
 */
router.post('/login', async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ message: 'Phone and password are required' });
  }

  try {
    const user = await User.findOne({ username: phone });
    if (user && bcryptjs.compareSync(password, user.password)) {
      // Generate a JWT token
      const token = generateJwtToken({ id: user._id, username: user.username });
      res.json({ token, userId: user._id });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update wallet balance
/**
 * Request body:
 * {
 *   "amount": Number, // Amount to add or deduct
 *   "action": "add" | "deduct" // Action to perform
 * }
 */
router.patch('/:id/wallet', async (req, res) => {
  const { amount, action } = req.body;

  if (req.params.id !== req.user._id) {
    return res.status(403).json({ message: 'Unauthorized' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (action === 'add') {
      user.walletBalance += amount;
    } else if (action === 'deduct') {
      if (user.walletBalance < amount) {
        return res.status(400).json({ message: 'Insufficient balance' });
      }
      user.walletBalance -= amount;
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }
    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
