const User = require('../models/User');
const Transaction = require('../models/Transaction');
const WithdrawalRequest = require('../models/WithdrawalRequest');
const Upi = require('../models/Upi');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get Admin Dashboard Stats
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingWithdrawals = await WithdrawalRequest.countDocuments({
      status: 'Pending',
    });
    const pendingDeposits = await Transaction.countDocuments({
      status: 'pending',
    });

    // Calculate total wallet liability
    // Optimization: Use aggregation for sum
    const walletStats = await User.aggregate([
      { $group: { _id: null, totalBalance: { $sum: '$walletBalance' } } },
    ]);
    const totalWalletBalance =
      walletStats.length > 0 ? walletStats[0].totalBalance : 0;

    res.json({
      totalUsers,
      pendingWithdrawals,
      pendingDeposits,
      totalWalletBalance,
    });
  } catch (err) {
    console.error('Stats Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get Pending Deposits
 * @route   GET /api/admin/deposits/pending
 * @access  Private (Admin)
 */
exports.getPendingDeposits = async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: 'pending' }).populate(
      'userId',
      'username',
    );
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

/**
 * @desc    Handle Deposit (Approve/Reject)
 * @route   PUT /api/admin/deposits/:id/status
 * @access  Private (Admin)
 */
exports.handleDeposit = async (req, res) => {
  const { status, reason } = req.body; // status: 'approved' | 'rejected'
  const { id } = req.params;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: 'Transaction already processed' });
    }

    if (status === 'approved') {
      // Credit Wallet
      const user = await User.findByIdAndUpdate(
        transaction.userId,
        { $inc: { walletBalance: transaction.amount } },
        { new: true },
      );
      if (!user) {
        return res
          .status(404)
          .json({ message: 'User not found for this transaction' });
      }
    }

    // Update Transaction
    transaction.status = status;
    // We could add a 'notes' field to transaction model if needed for rejection reason
    await transaction.save(); // status is enum 'pending','approved','rejected'

    res.json({ message: `Transaction ${status} successfully` });
  } catch (err) {
    console.error('Deposit Handle Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get Pending Withdrawals
 * @route   GET /api/admin/withdrawals/pending
 * @access  Private (Admin)
 */
exports.getPendingWithdrawals = async (req, res) => {
  try {
    const requests = await WithdrawalRequest.find({
      status: 'Pending',
    }).populate('userId', 'username');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching requests.' });
  }
};

/**
 * @desc    Handle Withdrawal (Approve/Reject)
 * @route   PUT /api/admin/withdrawals/:id/status
 * @access  Private (Admin)
 */
exports.handleWithdrawal = async (req, res) => {
  const { status, reason } = req.body; // 'Approved' or 'Rejected'
  const { id } = req.params; // Withdrawal ID

  // Note: Model uses Capitalized 'Approved'/'Rejected'. Let's normalize or respect it.
  // The previous code utilized 'Approved'/'Rejected'.
  if (!['Approved', 'Rejected'].includes(status)) {
    return res
      .status(400)
      .json({ message: 'Invalid status. Use Approved or Rejected.' });
  }

  try {
    const request = await WithdrawalRequest.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }

    // Update status
    request.status = status;
    if (reason)
      request.notes = (request.notes || '') + ' [Admin Note: ' + reason + ']';
    await request.save();

    // If rejected, refund the user
    if (status === 'Rejected') {
      await User.findByIdAndUpdate(request.userId, {
        $inc: { walletBalance: request.amount },
      });
    }

    res.json({ message: `Withdrawal ${status} successfully` });
  } catch (error) {
    console.error('Withdrawal Handle Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Update/Upload UPI QR
 * @route   POST /api/admin/upi
 * @access  Private (Admin)
 */
exports.updateUpiDetails = async (req, res) => {
  const { upiId } = req.body;
  try {
    if (!req.files || !req.files.qrCodeFile) {
      return res.status(400).send('No qrCode file uploaded.');
    }
    if (!upiId) {
      return res.status(400).send('upiId is required.');
    }

    const qrCodefile = req.files.qrCodeFile;
    const fileName = `${Date.now()}-${qrCodefile.name}`;
    // Go up one level from controllers to backend root then into uploads
    const uploadPath = path.join(
      __dirname,
      '../public/uploads/images',
      fileName,
    );

    // Ensure dir exists
    const dir = path.dirname(uploadPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await qrCodefile.mv(uploadPath);

    let upiData = await Upi.findOne();

    if (upiData) {
      // Delete old image if exists
      const oldFilePath = path.join(
        __dirname,
        '../public/uploads/images',
        path.basename(upiData.upiImage),
      );
      if (fs.existsSync(oldFilePath) && upiData.upiImage.includes('uploads')) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch (e) {
          console.error('Error deleting old file', e);
        }
      }
      upiData.upiId = upiId;
      upiData.upiImage = `/images/${fileName}`; // Assumes static serve from /images
    } else {
      upiData = new Upi({
        upiId,
        upiImage: `/images/${fileName}`,
      });
    }

    const saved = await upiData.save();
    return res.status(200).json(saved);
  } catch (err) {
    console.error('UPI Update Error:', err);
    res.status(500).send(err.message);
  }
};
