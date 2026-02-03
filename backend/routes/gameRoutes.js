const express = require('express');
const {
  placeBid,
  cancelBid,
  getUserBids,
} = require('../controllers/gameController');
const { protectUser } = require('../middlewares/authMiddleware');
const router = express.Router();

router.post('/bids', protectUser, placeBid);
router.delete('/bids/:id', protectUser, cancelBid);
router.get('/bids/my', protectUser, getUserBids);

module.exports = router;
