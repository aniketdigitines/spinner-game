const express = require('express');
const router = express.Router();
const Upi = require('../models/Upi');
const path = require('path');
const fs = require('fs');
const { protectAdmin, protectUser } = require('../middlewares/authMiddleware');

// UPI fetch route for users (and admins)
router.get('/', protectUser, async (req, res) => {
  try {
    const upi = await Upi.findOne();
    if (!upi) {
      return res.status(404).json({ message: 'UPI data not found' });
    }
    res.json(upi);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPI update route for admin
router.post('/', protectAdmin, async (req, res) => {
  const { upiId } = req.body;
  try {
    if (!req.files || !req.files.qrCodeFile) {
      return res.status(400).send('No qrCode file uploaded.');
    }
    if (!upiId) {
      return res.status(400).send('upiId is required.');
    }

    const qrCodefile = req.files.qrCodeFile;
    // Create a unique filename to prevent overwriting
    const fileName = `${Date.now()}-${qrCodefile.name}`;
    // Fix path to point to backend/uploads/images
    const uploadPath = path.join(__dirname, '../uploads/images', fileName);

    // Make sure directory exists
    const dir = path.dirname(uploadPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Move the file to the folder
    await qrCodefile.mv(uploadPath);
    // Check if UPI data already exists
    const existingUpi = await Upi.findOne();

    if (existingUpi) {
      // Update existing UPI data
      const oldFilePath = path.join(
        __dirname,
        '../uploads/images',
        path.basename(existingUpi.upiImage),
      );
      if (fs.existsSync(oldFilePath)) {
        fs.unlink(oldFilePath, (err) => {
          if (err) {
            console.error('Failed to delete old QR code file:', err);
          }
        });
      }

      existingUpi.upiId = upiId;
      existingUpi.upiImage = `/images/${fileName}`;
      const updatedUpi = await existingUpi.save();
      return res.status(200).json(updatedUpi);
    } else {
      // Create new UPI data
      const newUpi = new Upi({
        upiId,
        upiImage: `/images/${fileName}`,
      });
      const savedUpi = await newUpi.save();
      return res.status(201).json(savedUpi);
    }
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

module.exports = router;
