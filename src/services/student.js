import api from './api';

export const studentService = {
  // Dashboard data
  getDashboard: async () => {
    const response = await api.get('/student/dashboard');
    return response.data;
  },

  // Fee structure
  getFeeStructure: async () => {
    const response = await api.get('/student/fee-structure');
    return response.data;
  },

  // Transactions
  getTransactions: async (page = 1, limit = 10) => {
    const response = await api.get(`/student/transactions?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Single transaction
  getTransaction: async (id) => {
    const response = await api.get(`/student/transactions/${id}`);
    return response.data;
  },

  // Create payment
  createPayment: async (paymentData) => {
    const response = await api.post('/student/payments', paymentData);
    return response.data;
  },

  // Get payment methods
  getPaymentMethods: async () => {
    const response = await api.get('/student/payment-methods');
    return response.data;
  },

  // Profile
  getProfile: async () => {
    const response = await api.get('/student/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/student/profile', profileData);
    return response.data;
  },

  uploadProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);
    
    const response = await api.post('/student/profile/picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Notifications
  getNotifications: async () => {
    const response = await api.get('/student/notifications');
    return response.data;
  },

  markNotificationRead: async (id) => {
    const response = await api.put(`/student/notifications/${id}/read`);
    return response.data;
  },

  // Support tickets
  getSupportTickets: async () => {
    const response = await api.get('/student/support-tickets');
    return response.data;
  },

  createSupportTicket: async (ticketData) => {
    const response = await api.post('/student/support-tickets', ticketData);
    return response.data;
  },

  // Announcements
  getAnnouncements: async () => {
    const response = await api.get('/student/announcements');
    return response.data;
  },
};