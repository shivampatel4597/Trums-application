const BillService = require('../services/BillService');
const { uploadImageBuffer } = require('../config/cloudinary');
const multer = require('multer');

// Configure multer memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
}).single('meterImage');

class BillController {
  // Handles multi-part form upload and creates a bill
  async createBill(req, res) {
    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ message: `File upload error: ${err.message}` });
      }

      try {
        const { roomId, billingMonth, currentReading, previousReading, electricityRate } = req.body;

        if (!req.file) {
          return res.status(400).json({ message: 'Meter reading photo is required' });
        }

        // Upload buffer to Cloudinary with compression & optimization
        const cloudinaryImageUrl = await uploadImageBuffer(req.file.buffer);

        // Execute bill calculation and storage
        const newBill = await BillService.calculateAndCreateBill({
          roomId,
          billingMonth,
          currentReading,
          previousReading,
          electricityRate,
          cloudinaryImageUrl
        });

        res.status(201).json(newBill);
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    });
  }

  async getBills(req, res) {
    try {
      const filter = {};
      
      // Strict isolation: Tenants can only request bills for their assigned room
      if (req.user.role === 'tenant') {
        if (!req.user.assignedRoomId) {
          return res.status(200).json([]); // No assigned room means no bills
        }
        filter.roomId = req.user.assignedRoomId;
      } else if (req.query.roomId) {
        filter.roomId = req.query.roomId;
      }

      if (req.query.paymentStatus) {
        filter.paymentStatus = req.query.paymentStatus;
      }

      const bills = await BillService.getBills(filter);
      res.status(200).json(bills);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getRoomLedger(req, res) {
    try {
      const { roomId } = req.params;

      // Strict isolation check
      if (req.user.role === 'tenant' && (!req.user.assignedRoomId || req.user.assignedRoomId.toString() !== roomId)) {
        return res.status(403).json({ message: 'Forbidden. Access restricted to assigned room ledger.' });
      }

      const ledger = await BillService.getBillHistoryForRoom(roomId);
      res.status(200).json(ledger);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getRoomLatestBill(req, res) {
    try {
      const { roomId } = req.params;

      // Strict isolation check
      if (req.user.role === 'tenant' && (!req.user.assignedRoomId || req.user.assignedRoomId.toString() !== roomId)) {
        return res.status(403).json({ message: 'Forbidden. Access restricted to assigned room bill.' });
      }

      const bill = await BillService.getLatestBillForRoom(roomId);
      res.status(200).json(bill);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async recordPayment(req, res) {
    try {
      const { id } = req.params;
      const updated = await BillService.recordPayment(id, req.body);
      res.status(200).json(updated);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateBill(req, res) {
    try {
      const { id } = req.params;
      const updated = await BillService.updateBill(id, req.body);
      res.status(200).json(updated);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteBill(req, res) {
    try {
      const { id } = req.params;
      await BillService.deleteBill(id);
      res.status(200).json({ message: 'Bill deleted successfully' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new BillController();
