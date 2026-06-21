const express = require('express');
const router = express.Router();
const BillController = require('../controllers/BillController');
const { verifyToken, isAdmin, restrictToOwnRoom } = require('../middleware/authMiddleware');

// Get all bills (filtered automatically: tenants only get their own bills, admins get all or filter by room)
router.get('/', verifyToken, BillController.getBills);

// Get latest bill for a specific room (secured by restrictToOwnRoom)
router.get('/latest/:roomId', verifyToken, restrictToOwnRoom, BillController.getRoomLatestBill);

// Get billing ledger/history for a specific room (secured by restrictToOwnRoom)
router.get('/ledger/:roomId', verifyToken, restrictToOwnRoom, BillController.getRoomLedger);

// Admin-only: Create new bill (handles image upload, reading validation, and calculations)
router.post('/', verifyToken, isAdmin, BillController.createBill);

// Admin-only: Record payment (split status & deposits)
router.post('/pay/:id', verifyToken, isAdmin, BillController.recordPayment);

// Admin-only: Update bill details
router.put('/:id', verifyToken, isAdmin, BillController.updateBill);

// Admin-only: Delete bill
router.delete('/:id', verifyToken, isAdmin, BillController.deleteBill);

module.exports = router;
