import api from './api';

export const adminService = {
  // Dashboard data
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // Fee management
  getFeeCategories: async () => {
    const response = await api.get('/admin/fee-categories');
    return response.data;
  },

  createFeeCategory: async (feeData) => {
    const response = await api.post('/admin/fee-categories', feeData);
    return response.data;
  },

  updateFeeCategory: async (id, feeData) => {
    const response = await api.put(`/admin/fee-categories/${id}`, feeData);
    return response.data;
  },

  deleteFeeCategory: async (id) => {
    const response = await api.delete(`/admin/fee-categories/${id}`);
    return response.data;
  },

  // Payments
  getAllPayments: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    const response = await api.get(`/admin/payments?${queryString}`);
    return response.data;
  },

  getPaymentDetails: async (id) => {
    const response = await api.get(`/admin/payments/${id}`);
    return response.data;
  },

  updatePaymentStatus: async (id, status) => {
    const response = await api.put(`/admin/payments/${id}/status`, { status });
    return response.data;
  },

  // Student management
  getAllStudents: async (page = 1, limit = 10, filters = {}) => {
    const queryString = new URLSearchParams({ page, limit, ...filters }).toString();
    const response = await api.get(`/admin/students?${queryString}`);
    return response.data;
  },

  getStudentDetails: async (id) => {
    const response = await api.get(`/admin/students/${id}`);
    return response.data;
  },

  createStudent: async (studentData) => {
    const response = await api.post('/admin/students', studentData);
    return response.data;
  },

  updateStudent: async (id, studentData) => {
    const response = await api.put(`/admin/students/${id}`, studentData);
    return response.data;
  },

  deleteStudent: async (id) => {
    const response = await api.delete(`/admin/students/${id}`);
    return response.data;
  },

  // Bulk operations
  bulkUploadStudents: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/admin/students/bulk-upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Reports
  getReports: async (type, dateRange) => {
    const response = await api.get(`/admin/reports/${type}`, {
      params: dateRange,
    });
    return response.data;
  },

  // Reminders
  sendReminders: async (reminderData) => {
    const response = await api.post('/admin/send-reminders', reminderData);
    return response.data;
  },

  // Activity log
  getActivityLog: async (page = 1, limit = 20) => {
    const response = await api.get(`/admin/activity-log?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Student status
  getStudentStatus: async () => {
    const response = await api.get('/admin/student-status');
    return response.data;
  },
};