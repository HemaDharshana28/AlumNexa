require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/events', require('./routes/events'));
app.use('/api/mentorship', require('./routes/mentorship'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/registration', require('./routes/registration'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Alumni Platform API running', timestamp: new Date() });
});

// Admin seeder route (first time setup only)
app.post('/api/seed-admin', async (req, res) => {
  try {
    const User = require('./models/User');

    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Admin already exists'
      });
    }

    const bcrypt = require('bcryptjs');

const hashedPassword = await bcrypt.hash(
  req.body.password || 'Admin@123',
  12
);

const admin = await User.create({
  name: 'Super Admin',
  email: req.body.email || 'admin@alumni.com',
  password: hashedPassword,
  role: 'admin',
});

    await admin.save();

    return res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error('Seed admin error:', error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Alumni Platform Server running on port ${PORT}`);
});

module.exports = app;
