const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', UserController.login);

// Authenticated routes
router.get('/profile', verifyToken, UserController.getProfile);

// Admin-only routes
router.post('/tenants', verifyToken, isAdmin, UserController.registerTenant);
router.get('/tenants', verifyToken, isAdmin, UserController.getTenants);
router.put('/tenants/:id', verifyToken, isAdmin, UserController.updateTenant);
router.delete('/tenants/:id', verifyToken, isAdmin, UserController.deleteTenant);

module.exports = router;
