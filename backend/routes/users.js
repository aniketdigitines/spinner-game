const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcryptjs = require('bcryptjs');
const { generateJwtToken } = require('../utils/jwt');

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    //find by username
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update wallet balance
router.patch('/:id/wallet', async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // user.walletBalance += amount; // or -= for deduction
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Registration route
router.post('/register', async (req, res) => {
  try {
    const { phone, password, inviteCode } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone and password required' });
    }

    const existingUser = await User.findOne({ username: phone });
    if (existingUser) {
      return res.status(200).json({ message: 'Phone already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    console.log(hashedPassword);
    const user = await User.create({
      username: phone,
      password: hashedPassword,
      walletBalance: 50, // Small welcome bonus instead of 100k
    });

    res.status(201).json({
      message: 'Registered successfully',
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).send('Phone and password are required');
  }

  try {
    // Find the user by username in the MongoDB collection
    const user = await User.findOne({ username: phone });
    // Check if the user exists and the password matches
    if (user && bcryptjs.compareSync(password, user.password)) {
      // Generate a JWT token
      const token = generateJwtToken({ id: user._id, username: user.username });
      res.json({ token, userId: user._id });
    } else {
      res.status(401).send('Invalid credentials');
    }
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
