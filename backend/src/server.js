require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const UserService = require('./services/UserService');

const userRoutes = require('./routes/userRoutes');
const roomRoutes = require('./routes/roomRoutes');
const billRoutes = require('./routes/billRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
connectDB().then(async () => {
  // Seed the admin user if not present
  try {
    await UserService.seedAdmin();
  } catch (error) {
    console.error('Failed to seed default landlord admin account:', error.message);
  }
});

// Mounting API routes
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bills', billRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Root message
app.get('/', (req, res) => {
  res.send('Tenant Rent & Utility Management System (TRUMS) API is running.');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`TRUMS Backend listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
