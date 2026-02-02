const express = require('express');
const UpiData = require('../models/Upi');
const router = express.Router();
const path = require('path');
var fs = require('fs');

router.get('/upi', async (req, res) => {
  try {
    // Since there will always be only one UPI record, we fetch the first one
    const upiData = await UpiData.findOne();
    if (!upiData) {
      return res.status(404).json({ message: 'No UPI data found' });
    }
    res.status(200).json(upiData); // Return the UPI data
  } catch (error) {
    console.error('Error fetching UPI data:', error);
    res.status(500).json({ error: 'Error fetching UPI data' });
  }
});

router.post('/update-upi', async (req, res) => {
  if (!req.files) {
    return res.status(400).json({ error: 'No file was uploaded.' });
  }

  const img = req.files.files;
  const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileName = Date.now() + '-' + img.name;
  const filePath = path.join(uploadDir, fileName);

  img.mv(filePath, async (err) => {
    if (err) {
      console.error('Failed to store the file', err);
      return res.status(500).json({ error: 'Failed to store the file' });
    }

    const { upiId } = req.body;

    if (!upiId) {
      return res.status(400).json({ error: 'upiId is required.' });
    }

    try {
      // Check if any UPI data exists
      const existingUpiData = await UpiData.findOne();

      if (existingUpiData) {
        // Update the existing record
        existingUpiData.upiId = upiId; // Update UPI ID if required
        existingUpiData.upiImage = '/uploads/' + fileName;

        const updatedUpiData = await existingUpiData.save();
        return res
          .status(200)
          .json({
            message: 'UPI data updated successfully.',
            data: updatedUpiData,
          });
      } else {
        // Create a new record if no entry exists
        const upiData = new UpiData({
          upiId,
          upiImage: '/uploads/' + fileName,
        });

        const newUpiData = await upiData.save();
        return res
          .status(201)
          .json({
            message: 'UPI data created successfully.',
            data: newUpiData,
          });
      }
    } catch (error) {
      console.error('Error processing UPI data:', error);
      return res.status(500).json({ error: 'Error processing UPI data' });
    }
  });
});

module.exports = router;
