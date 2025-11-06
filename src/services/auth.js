import api from './api';
import mockAuthService from './mockAuth';

// Use mock service for demo purposes
const USE_MOCK = true;

export const authService = {
  // Student login
  studentLogin: async (email, password) => {
    if (USE_MOCK) {
      return await mockAuthService.studentLogin(email, password);
    }
    const response = await api.post('/auth/student/login', { email, password });
    return response.data;
  },

  // Admin login
  adminLogin: async (email, password) => {
    if (USE_MOCK) {
      return await mockAuthService.adminLogin(email, password);
    }
    const response = await api.post('/auth/admin/login', { email, password });
    return response.data;
  },

  // Student registration
  studentRegister: async (studentData) => {
    if (USE_MOCK) {
      return await mockAuthService.studentRegister(studentData);
    }
    const response = await api.post('/auth/student/register', studentData);
    return response.data;
  },

  // Admin registration
  adminRegister: async (adminData) => {
    if (USE_MOCK) {
      return await mockAuthService.adminRegister(adminData);
    }
    const response = await api.post('/auth/admin/register', adminData);
    return response.data;
  },

  // Logout
  logout: async () => {
    if (USE_MOCK) {
      return { success: true };
    }
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // Forgot password
  forgotPassword: async (email) => {
    if (USE_MOCK) {
      return { success: true, message: 'Password reset link sent to email' };
    }
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (token, password) => {
    if (USE_MOCK) {
      return { success: true, message: 'Password reset successful' };
    }
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  },

  // Verify token
  verifyToken: async () => {
    if (USE_MOCK) {
      return await mockAuthService.verifyToken();
    }
    const response = await api.get('/auth/verify');
    return response.data;
  },
};