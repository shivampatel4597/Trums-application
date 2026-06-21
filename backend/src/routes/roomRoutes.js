const express = require('express');
const router = express.Router();
const RoomController = require('../controllers/RoomController');
const { verifyToken, isAdmin, restrictToOwnRoom } = require('../middleware/authMiddleware');

// Room List (Admin only)
router.get('/', verifyToken, isAdmin, RoomController.getRooms);

// Single Room View (Restricted to own room for Tenants, unrestricted for Admin)
router.get('/:roomId', verifyToken, restrictToOwnRoom, RoomController.getRoom);

// Admin-only Room Modifications
router.post('/', verifyToken, isAdmin, RoomController.createRoom);
router.put('/:id', verifyToken, isAdmin, RoomController.updateRoom);
router.delete('/:id', verifyToken, isAdmin, RoomController.deleteRoom);

// Tenant-to-Room assignments (Admin only)
router.post('/assign', verifyToken, isAdmin, RoomController.assignTenant);
router.post('/unassign', verifyToken, isAdmin, RoomController.unassignTenant);

module.exports = router;
