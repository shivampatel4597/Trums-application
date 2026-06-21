import apiClient from './apiClient';

class BillRepository {
  async getBills(filters = {}) {
    const response = await apiClient.get('/bills', { params: filters });
    return response.data;
  }

  async getRoomLatestBill(roomId) {
    const response = await apiClient.get(`/bills/latest/${roomId}`);
    return response.data;
  }

  async getRoomLedger(roomId) {
    const response = await apiClient.get(`/bills/ledger/${roomId}`);
    return response.data;
  }

  async createBill(formData) {
    // Sending multi-part form data containing the file upload and metadata
    const response = await apiClient.post('/bills', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  async recordPayment(id, paymentData) {
    const response = await apiClient.post(`/bills/pay/${id}`, paymentData);
    return response.data;
  }

  async updateBill(id, billData) {
    const response = await apiClient.put(`/bills/${id}`, billData);
    return response.data;
  }

  async deleteBill(id) {
    const response = await apiClient.delete(`/bills/${id}`);
    return response.data;
  }
}

export default new BillRepository();
