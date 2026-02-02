const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { faker } = require('@faker-js/faker');
const User = require('../models/User'); // Assuming your User model is in models/User.js

const dns = require('dns');
dns.setServers(['1.1.1.1']);

// Connect to MongoDB
mongoose.connect(
  'mongodb+srv://easyevents:rohit123@cluster0.lvf4fr6.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000, // 10 seconds timeout
  },
);

const db = mongoose.connection;

// Event listeners for connection status
db.on('connected', () => {
  console.log('MongoDB connected successfully...');
  seedUsers(); // Proceed to seed users if connected
});

db.on('error', (err) => {
  console.error('Connection error:', err);
});

db.on('disconnected', () => {
  console.log('MongoDB disconnected...');
});

const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('Users deleted successfully.');

    // Create 50 users
    for (let i = 0; i < 50; i++) {
      const username = faker.internet.userName();
      const email = faker.internet.email();
      const password = bcrypt.hashSync('password123', 10); // Default password for all users
      const walletBalance = faker.finance.amount(0, 1000, 2); // Random balance between 0 and 1000

      const user = new User({
        username,
        email,
        password,
        walletBalance,
      });

      await user.save();
    }

    console.log('50 users have been seeded!');
  } catch (err) {
    console.error('Operation failed:', err);
  } finally {
    mongoose.connection.close(); // Close the connection after the operation
  }
};
