const Bill = require('../models/Bill');

class BillRepository {
  async findById(id) {
    return await Bill.findById(id).populate('roomId');
  }

  async findByRoomIdAndMonth(roomId, billingMonth) {
    return await Bill.findOne({ roomId, billingMonth }).populate('roomId');
  }

  async findLatestByRoomId(roomId) {
    // Find the latest bill based on currentReading or createdAt
    return await Bill.findOne({ roomId }).sort({ createdAt: -1 }).populate('roomId');
  }

  async findHistoryByRoomId(roomId) {
    return await Bill.find({ roomId }).sort({ createdAt: -1 }).populate('roomId');
  }

  async findAll(filter = {}) {
    return await Bill.find(filter).populate('roomId').sort({ createdAt: -1 });
  }

  async create(billData) {
    const bill = new Bill(billData);
    return await bill.save();
  }

  async update(id, updateData) {
    return await Bill.findByIdAndUpdate(id, updateData, { new: true }).populate('roomId');
  }

  async delete(id) {
    return await Bill.findByIdAndDelete(id);
  }
}

module.exports = new BillRepository();
