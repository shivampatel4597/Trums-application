import apiClient from './apiClient';

class AuthRepository {
  async login(email, password) {
    const response = await apiClient.post('/users/login', { email, password });
    return response.data;
  }

  async getProfile() {
    const response = await apiClient.get('/users/profile');
    return response.data;
  }

  async getTenants() {
    const response = await apiClient.get('/users/tenants');
    return response.data;
  }

  async createTenant(tenantData) {
    const response = await apiClient.post('/users/tenants', tenantData);
    return response.data;
  }

  async updateTenant(id, tenantData) {
    const response = await apiClient.put(`/users/tenants/${id}`, tenantData);
    return response.data;
  }

  async deleteTenant(id) {
    const response = await apiClient.delete(`/users/tenants/${id}`);
    return response.data;
  }
}

export default new AuthRepository();
