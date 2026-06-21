const RoomRepository = require('../repositories/RoomRepository');
const UserRepository = require('../repositories/UserRepository');

class RoomService {
  async getRooms() {
    return await RoomRepository.findAll();
  }

  async getRoomById(id) {
    const room = await RoomRepository.findById(id);
    if (!room) {
      throw new Error('Room not found');
    }
    return room;
  }

  async createRoom(roomData) {
    const { roomNumber, baseRent } = roomData;
    if (!roomNumber) {
      throw new Error('Room number is required');
    }

    const existingRoom = await RoomRepository.findByRoomNumber(roomNumber);
    if (existingRoom) {
      throw new Error(`Room ${roomNumber} already exists`);
    }

    return await RoomRepository.create({
      roomNumber,
      baseRent: Number(baseRent) || 0,
      isOccupied: false
    });
  }

  async updateRoom(id, updateData) {
    const room = await RoomRepository.findById(id);
    if (!room) {
      throw new Error('Room not found');
    }
    
    // Check if room number is changed and if it collides with another room
    if (updateData.roomNumber && updateData.roomNumber !== room.roomNumber) {
      const existing = await RoomRepository.findByRoomNumber(updateData.roomNumber);
      if (existing) {
        throw new Error(`Room number ${updateData.roomNumber} already in use`);
      }
    }

    return await RoomRepository.update(id, updateData);
  }

  async deleteRoom(id) {
    const room = await RoomRepository.findById(id);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if anyone is assigned to this room
    const tenant = await UserRepository.findByRoomId(id);
    if (tenant) {
      throw new Error('Cannot delete room because it is assigned to a tenant. Unassign the tenant first.');
    }

    return await RoomRepository.delete(id);
  }

  async assignTenantToRoom(roomId, tenantId) {
    const room = await RoomRepository.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    const user = await UserRepository.findById(tenantId);
    if (!user || user.role !== 'tenant') {
      throw new Error('Invalid tenant user');
    }

    // If tenant is already assigned to a different room, clean up that room
    if (user.assignedRoomId && user.assignedRoomId.toString() !== roomId) {
      const oldRoomId = user.assignedRoomId.toString();
      // Check if there are other tenants in that room, otherwise set occupied false
      const otherTenants = await UserRepository.findAllTenants();
      const hasOthers = otherTenants.some(t => t.assignedRoomId && t.assignedRoomId.toString() === oldRoomId && t._id.toString() !== tenantId);
      if (!hasOthers) {
        await RoomRepository.update(oldRoomId, { isOccupied: false });
      }
    }

    // Update tenant assignment
    await UserRepository.update(tenantId, { assignedRoomId: roomId });
    
    // Update room occupancy status
    return await RoomRepository.update(roomId, { isOccupied: true });
  }

  async unassignTenant(tenantId) {
    const user = await UserRepository.findById(tenantId);
    if (!user || user.role !== 'tenant') {
      throw new Error('Invalid tenant user');
    }

    const roomId = user.assignedRoomId;
    if (roomId) {
      await UserRepository.update(tenantId, { assignedRoomId: null });
      
      // Check if other tenants are still in the room
      const tenants = await UserRepository.findAllTenants();
      const hasOthers = tenants.some(t => t.assignedRoomId && t.assignedRoomId.toString() === roomId.toString() && t._id.toString() !== tenantId);
      if (!hasOthers) {
        await RoomRepository.update(roomId, { isOccupied: false });
      }
    }
  }
}

module.exports = new RoomService();
