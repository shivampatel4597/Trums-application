const UserService = require('../services/UserService');

class UserController {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await UserService.authenticateUser(email, password);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async registerTenant(req, res) {
    try {
      // Force role to tenant for safety
      const tenantData = { ...req.body, role: 'tenant' };
      const newTenant = await UserService.registerUser(tenantData);
      
      // Exclude password in response
      const response = {
        id: newTenant._id,
        name: newTenant.name,
        email: newTenant.email,
        phone: newTenant.phone,
        role: newTenant.role,
        assignedRoomId: newTenant.assignedRoomId,
        profileImageUrl: newTenant.profileImageUrl
      };
      res.status(201).json(response);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await UserService.getUserById(req.user.id);
      res.status(200).json({
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        assignedRoomId: user.assignedRoomId,
        profileImageUrl: user.profileImageUrl
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getTenants(req, res) {
    try {
      const tenants = await UserService.getAllTenants();
      const mapped = tenants.map(t => ({
        id: t._id,
        name: t.name,
        email: t.email,
        phone: t.phone,
        role: t.role,
        assignedRoomId: t.assignedRoomId,
        profileImageUrl: t.profileImageUrl
      }));
      res.status(200).json(mapped);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateTenant(req, res) {
    try {
      const { id } = req.params;
      const updated = await UserService.updateTenant(id, req.body);
      res.status(200).json({
        id: updated._id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        assignedRoomId: updated.assignedRoomId
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteTenant(req, res) {
    try {
      const { id } = req.params;
      // First unassign tenant from room
      await RoomService.unassignTenant(id);
    } catch (e) {
      // RoomService might be required inline to prevent circular references if any
    }

    try {
      const { id } = req.params;
      // We will perform the unassign inside the service if needed, let's keep it safe.
      const RoomService = require('../services/RoomService'); // inline require to prevent circular references
      await RoomService.unassignTenant(id);
      await UserService.deleteTenant(id);
      res.status(200).json({ message: 'Tenant deleted successfully' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new UserController();
