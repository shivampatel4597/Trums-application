const User = require('../models/User');

class UserRepository {
  async findByEmail(email) {
    return await User.findOne({ email });
  }

  async findById(id) {
    return await User.findById(id).populate('assignedRoomId');
  }

  async create(userData) {
    const user = new User(userData);
    return await user.save();
  }

  async update(id, updateData) {
    return await User.findByIdAndUpdate(id, updateData, { new: true }).populate('assignedRoomId');
  }

  async delete(id) {
    return await User.findByIdAndDelete(id);
  }

  async findAllTenants() {
    return await User.find({ role: 'tenant' }).populate('assignedRoomId');
  }

  async findByRoomId(roomId) {
    return await User.findOne({ assignedRoomId: roomId });
  }
}

module.exports = new UserRepository();
