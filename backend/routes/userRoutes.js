const express = require('express');
const { getUserProfile } = require('../controllers/userController');
const { protectUser } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/profile', protectUser, getUserProfile);

module.exports = router;
