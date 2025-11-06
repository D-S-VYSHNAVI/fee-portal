// Mock authentication service for demo purposes
const mockUsers = [
  {
    id: '1',
    email: 'vyshnavi@example.com',
    password: 'vysh1234',
    role: 'student',
    name: 'John Student',
    studentId: 'STU001',
    class: '10th Grade',
    phone: '+91 98765 43210',
    address: '123 Student Street, Education City',
    parentName: 'Mr. Parent',
    parentPhone: '+91 98765 43211',
    parentEmail: 'parent@example.com'
  },
  {
    id: '2',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    name: 'Admin User',
    permissions: ['manage_fees', 'view_reports', 'manage_students']
  }
];

const generateToken = () => {
  return 'mock_token_' + Math.random().toString(36).substr(2, 9);
};

export const mockAuthService = {
  // Student login
  studentLogin: async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    const user = mockUsers.find(u => u.email === email && u.password === password && u.role === 'student');
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    const token = generateToken();
    const { password: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token
    };
  },

  // Admin login
  adminLogin: async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    const user = mockUsers.find(u => u.email === email && u.password === password && u.role === 'admin');
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    const token = generateToken();
    const { password: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token
    };
  },

  // Student registration
  studentRegister: async (studentData) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    // Check if email already exists
    const existingUser = mockUsers.find(u => u.email === studentData.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }
    
    const newStudent = {
      id: 'student_' + (mockUsers.length + 1),
      email: studentData.email,
      password: studentData.password,
      role: 'student',
      name: studentData.name,
      studentId: 'STU' + String(mockUsers.length + 1).padStart(3, '0'),
      class: studentData.class || 'Not Assigned',
      phone: studentData.phone || '',
      address: studentData.address || '',
      parentName: studentData.parentName || '',
      parentPhone: studentData.parentPhone || '',
      parentEmail: studentData.parentEmail || ''
    };
    
    mockUsers.push(newStudent);
    
    const token = generateToken();
    const { password: _, ...userWithoutPassword } = newStudent;
    
    return {
      user: userWithoutPassword,
      token
    };
  },

  // Admin registration
  adminRegister: async (adminData) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    // Check if email already exists
    const existingUser = mockUsers.find(u => u.email === adminData.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }
    
    const newAdmin = {
      id: 'admin_' + (mockUsers.length + 1),
      email: adminData.email,
      password: adminData.password,
      role: 'admin',
      name: adminData.name,
      permissions: ['manage_fees', 'view_reports', 'manage_students']
    };
    
    mockUsers.push(newAdmin);
    
    const token = generateToken();
    const { password: _, ...userWithoutPassword } = newAdmin;
    
    return {
      user: userWithoutPassword,
      token
    };
  },

  // Verify token
  verifyToken: async () => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    return { valid: true };
  }
};

export default mockAuthService;