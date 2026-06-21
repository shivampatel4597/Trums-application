const RoomService = require('../services/RoomService');

class RoomController {
  async getRooms(req, res) {
    try {
      const rooms = await RoomService.getRooms();
      res.status(200).json(rooms);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getRoom(req, res) {
    try {
      const id = req.params.roomId;
      console.log(id)
      const room = await RoomService.getRoomById(id);
      res.status(200).json(room);
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  }

  async createRoom(req, res) {
    try {
      const newRoom = await RoomService.createRoom(req.body);
      res.status(201).json(newRoom);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateRoom(req, res) {
    try {
      const { id } = req.params;
      const updated = await RoomService.updateRoom(id, req.body);
      res.status(200).json(updated);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteRoom(req, res) {
    try {
      const { id } = req.params;
      await RoomService.deleteRoom(id);
      res.status(200).json({ message: 'Room deleted successfully' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async assignTenant(req, res) {
    try {
      const { roomId, tenantId } = req.body;
      if (!roomId || !tenantId) {
        return res.status(400).json({ message: 'Room ID and Tenant ID are required' });
      }
      const updatedRoom = await RoomService.assignTenantToRoom(roomId, tenantId);
      res.status(200).json(updatedRoom);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async unassignTenant(req, res) {
    try {
      const { tenantId } = req.body;
      if (!tenantId) {
        return res.status(400).json({ message: 'Tenant ID is required' });
      }
      await RoomService.unassignTenant(tenantId);
      res.status(200).json({ message: 'Tenant unassigned successfully' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new RoomController();
