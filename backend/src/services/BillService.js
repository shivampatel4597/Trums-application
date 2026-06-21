const BillRepository = require('../repositories/BillRepository');
const RoomRepository = require('../repositories/RoomRepository');

class BillService {
  async calculateAndCreateBill(billData) {
    const { roomId, billingMonth, currentReading, previousReading, electricityRate, cloudinaryImageUrl } = billData;

    if (!roomId || !billingMonth || currentReading === undefined || previousReading === undefined || !electricityRate || !cloudinaryImageUrl) {
      throw new Error('All billing fields (Room, Month, Current Reading, Previous Reading, Electricity Rate, Image) are required');
    }

    const parsedCurrent = Number(currentReading);
    const parsedPrevious = Number(previousReading);
    const parsedRate = Number(electricityRate);

    if (isNaN(parsedCurrent) || isNaN(parsedPrevious) || isNaN(parsedRate)) {
      throw new Error('Readings and rate must be valid numbers');
    }

    if (parsedCurrent < parsedPrevious) {
      throw new Error('Current reading cannot be less than the previous reading');
    }

    // Retrieve Room to get baseRent
    const room = await RoomRepository.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if duplicate bill exists for this month and room
    const existing = await BillRepository.findByRoomIdAndMonth(roomId, billingMonth);
    if (existing) {
      throw new Error(`A bill already exists for room ${room.roomNumber} in ${billingMonth}`);
    }

    // Formula execution
    const electricityBill = Number(((parsedCurrent - parsedPrevious) * parsedRate).toFixed(2));
    const totalDue = Number((room.baseRent + electricityBill).toFixed(2));

    return await BillRepository.create({
      roomId,
      billingMonth,
      previousReading: parsedPrevious,
      currentReading: parsedCurrent,
      electricityRate: parsedRate,
      baseRent: room.baseRent,
      electricityBill,
      totalDue,
      cloudinaryImageUrl,
      rentStatus: 'Pending',
      utilityStatus: 'Pending'
    });
  }

  async getLatestBillForRoom(roomId) {
    return await BillRepository.findLatestByRoomId(roomId);
  }

  async getBillHistoryForRoom(roomId) {
    return await BillRepository.findHistoryByRoomId(roomId);
  }

  async getBills(filter = {}) {
    return await BillRepository.findAll(filter);
  }

  async recordPayment(billId, paymentData) {
    const { amountReceived, payRent, payUtility } = paymentData;
    
    const bill = await BillRepository.findById(billId);
    if (!bill) {
      throw new Error('Bill not found');
    }

    const room = await RoomRepository.findById(bill.roomId._id || bill.roomId);
    if (!room) {
      throw new Error('Associated room not found');
    }

    let totalAvailable = Number(amountReceived) + (room.depositBalance || 0);
    let totalNeeded = 0;

    if (payRent && bill.rentStatus === 'Pending') {
      totalNeeded += bill.baseRent;
    }
    if (payUtility && bill.utilityStatus === 'Pending') {
      totalNeeded += bill.electricityBill;
    }

    if (totalAvailable < totalNeeded) {
      throw new Error('Insufficient funds to cover selected payments (including deposit balance).');
    }

    // Deduct
    totalAvailable -= totalNeeded;

    // Update Bill
    if (payRent) bill.rentStatus = 'Paid';
    if (payUtility) bill.utilityStatus = 'Paid';
    
    // Save updated statuses
    const updatedBill = await BillRepository.update(billId, {
      rentStatus: bill.rentStatus,
      utilityStatus: bill.utilityStatus
    });

    // Save updated room balance
    await RoomRepository.update(room._id, { depositBalance: totalAvailable });

    return updatedBill;
  }

  async getBillById(id) {
    const bill = await BillRepository.findById(id);
    if (!bill) {
      throw new Error('Bill not found');
    }
    return bill;
  }

  async updateBill(id, updateData) {
    const bill = await BillRepository.findById(id);
    if (!bill) {
      throw new Error('Bill not found');
    }

    // Prepare fields to update
    let { billingMonth, currentReading, previousReading, electricityRate } = updateData;
    
    // Fallback to existing values if not provided
    billingMonth = billingMonth !== undefined ? billingMonth : bill.billingMonth;
    currentReading = currentReading !== undefined ? Number(currentReading) : bill.currentReading;
    previousReading = previousReading !== undefined ? Number(previousReading) : bill.previousReading;
    electricityRate = electricityRate !== undefined ? Number(electricityRate) : bill.electricityRate;

    if (isNaN(currentReading) || isNaN(previousReading) || isNaN(electricityRate)) {
      throw new Error('Readings and rate must be valid numbers');
    }
    if (currentReading < previousReading) {
      throw new Error('Current reading cannot be less than the previous reading');
    }

    // Check duplicate if month changed
    if (billingMonth !== bill.billingMonth) {
      const existing = await BillRepository.findByRoomIdAndMonth(bill.roomId._id || bill.roomId, billingMonth);
      if (existing && existing._id.toString() !== id.toString()) {
        throw new Error(`A bill already exists for this room in ${billingMonth}`);
      }
    }

    // Calculate new values
    const room = await RoomRepository.findById(bill.roomId._id || bill.roomId);
    if (!room) {
      throw new Error('Associated room not found');
    }

    const electricityBill = Number(((currentReading - previousReading) * electricityRate).toFixed(2));
    const totalDue = Number((room.baseRent + electricityBill).toFixed(2));

    const finalUpdateData = {
      billingMonth,
      previousReading,
      currentReading,
      electricityRate,
      electricityBill,
      totalDue
    };

    return await BillRepository.update(id, finalUpdateData);
  }

  async deleteBill(id) {
    const bill = await BillRepository.findById(id);
    if (!bill) {
      throw new Error('Bill not found');
    }
    // Also delete image from cloudinary if needed? Optional for now, but simple delete is fine
    return await BillRepository.delete(id);
  }
}

module.exports = new BillService();
