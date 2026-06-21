import apiClient from './apiClient';

class RoomRepository {
  async getRooms() {
    const response = await apiClient.get('/rooms');
    return response.data;
  }

  async getRoom(id) {
    const response = await apiClient.get(`/rooms/${id}`);
    return response.data;
  }

  async createRoom(roomData) {
    const response = await apiClient.post('/rooms', roomData);
    return response.data;
  }

  async updateRoom(id, roomData) {
    const response = await apiClient.put(`/rooms/${id}`, roomData);
    return response.data;
  }

  async deleteRoom(id) {
    const response = await apiClient.delete(`/rooms/${id}`);
    return response.data;
  }

  async assignTenant(roomId, tenantId) {
    const response = await apiClient.post('/rooms/assign', { roomId, tenantId });
    return response.data;
  }

  async unassignTenant(tenantId) {
    const response = await apiClient.post('/rooms/unassign', { tenantId });
    return response.data;
  }
}

export default new RoomRepository();
