const User = require('../models/User');
const bcryptjs = require('bcryptjs');
const { generateJwtToken } = require('../utils/jwt');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.registerUser = async (req, res) => {
  const { phone, password, inviteCode } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ message: 'Phone and password required' });
  }
  try {
    const existingUser = await User.findOne({ username: phone });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: 'Phone number already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await User.create({
      username: phone, // We use phone as username
      password: hashedPassword,
      walletBalance: 50, // Welcome bonus
      inviteCode, // Optional, can be used later
    });

    // Auto login after register
    const token = generateJwtToken({ id: user._id, username: user.username });

    res.status(201).json({
      message: 'Registered successfully',
      userId: user._id,
      token,
      walletBalance: user.walletBalance,
    });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.loginUser = async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ message: 'Phone and password are required' });
  }

  try {
    const user = await User.findOne({ username: phone });
    if (user && bcryptjs.compareSync(password, user.password)) {
      if (user.status === 'banned') {
        return res
          .status(403)
          .json({ message: 'Account is banned. Contact support.' });
      }

      // Generate a JWT token
      const token = generateJwtToken({ id: user._id, username: user.username });
      res.json({
        message: 'Login successful',
        token,
        userId: user._id,
        username: user.username,
        walletBalance: user.walletBalance,
      });
    } else {
      res.status(401).json({ message: 'Invalid phone number or password' });
    }
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};
