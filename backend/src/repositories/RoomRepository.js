const Room = require('../models/Room');

class RoomRepository {
  async findById(id) {
    return await Room.findById(id);
  }

  async findByRoomNumber(roomNumber) {
    return await Room.findOne({ roomNumber });
  }

  async findAll() {
    return await Room.find().sort({ roomNumber: 1 });
  }

  async create(roomData) {
    const room = new Room(roomData);
    return await room.save();
  }

  async update(id, updateData) {
    return await Room.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id) {
    return await Room.findByIdAndDelete(id);
  }
}

module.exports = new RoomRepository();
