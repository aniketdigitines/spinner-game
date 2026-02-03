const User = require('../models/User');

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Get Profile Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Update user details (optional)
 * @route   PUT /api/users/profile
 * @access  Private
 */
// Placeholder for future profile updates (name, email, etc.)
exports.updateUserProfile = async (req, res) => {
  // Implementation can be added based on needs
  res.status(501).json({ message: 'Not implemented' });
};
