import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/date';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    studentId: '',
    class: '',
    department: '',
    address: '',
    guardianName: '',
    guardianPhone: '',
    admissionDate: '',
    status: 'active'
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await adminService.getAllStudents();
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = () => {
    setModalType('add');
    setSelectedStudent(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      studentId: '',
      class: '',
      department: '',
      address: '',
      guardianName: '',
      guardianPhone: '',
      admissionDate: '',
      status: 'active'
    });
    setShowModal(true);
  };

  const handleEditStudent = (student) => {
    setModalType('edit');
    setSelectedStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone,
      studentId: student.studentId,
      class: student.class,
      department: student.department,
      address: student.address || '',
      guardianName: student.guardianName || '',
      guardianPhone: student.guardianPhone || '',
      admissionDate: student.admissionDate ? formatDate(student.admissionDate) : '',
      status: student.status || 'active'
    });
    setShowModal(true);
  };

  const handleViewStudent = (student) => {
    setModalType('view');
    setSelectedStudent(student);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'add') {
        await adminService.addStudent(formData);
      } else if (modalType === 'edit') {
        await adminService.updateStudent(selectedStudent.id, formData);
      }
      fetchStudents();
      setShowModal(false);
      setSelectedStudent(null);
    } catch (error) {
      console.error('Error saving student:', error);
      alert('Failed to save student. Please try again.');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        await adminService.deleteStudent(studentId);
        fetchStudents();
      } catch (error) {
        console.error('Error deleting student:', error);
        alert('Failed to delete student. Please try again.');
      }
    }
  };

  const handleStatusChange = async (studentId, newStatus) => {
    try {
      await adminService.updateStudentStatus(studentId, newStatus);
      fetchStudents();
    } catch (error) {
      console.error('Error updating student status:', error);
      alert('Failed to update student status. Please try again.');
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phone.includes(searchTerm);
    
    const matchesClass = filterClass === 'all' || student.class === filterClass;
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    
    return matchesSearch && matchesClass && matchesStatus;
  });

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  const getTotalPendingAmount = () => {
    return filteredStudents.reduce((total, student) => {
      const pending = (student.totalFees || 0) - (student.paidFees || 0);
      return total + Math.max(0, pending);
    }, 0);
  };

  const getOverdueStudents = () => {
    return filteredStudents.filter(student => student.hasOverdueFees).length;
  };

  if (loading) {
    return <Loader text="Loading students..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Student Management
            </h1>
            <p className="text-gray-400">
              {students.length} total students • {getOverdueStudents()} overdue • {formatCurrency(getTotalPendingAmount())} total pending
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddStudent}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
          >
            ➕ Add Student
          </motion.button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-blue-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-blue-400 text-2xl">👥</div>
              <div className="text-blue-400 text-sm">Total</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {filteredStudents.length}
            </div>
            <div className="text-gray-400 text-sm">Active Students</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-green-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-green-400 text-2xl">✅</div>
              <div className="text-green-400 text-sm">Paid</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {filteredStudents.filter(s => (s.totalFees || 0) - (s.paidFees || 0) === 0).length}
            </div>
            <div className="text-gray-400 text-sm">Fully Paid</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-yellow-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-yellow-400 text-2xl">🟡</div>
              <div className="text-yellow-400 text-sm">Partial</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {filteredStudents.filter(s => {
                const pending = (s.totalFees || 0) - (s.paidFees || 0);
                return pending > 0 && pending < (s.totalFees || 0) * 0.5;
              }).length}
            </div>
            <div className="text-gray-400 text-sm">Partially Paid</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-red-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-red-400 text-2xl">🔴</div>
              <div className="text-red-400 text-sm">Overdue</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {getOverdueStudents()}
            </div>
            <div className="text-gray-400 text-sm">Overdue Students</div>
          </div>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row gap-4 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
        >
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by name, ID, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Classes</option>
            <option value="1st Year" className="bg-gray-800">1st Year</option>
            <option value="2nd Year" className="bg-gray-800">2nd Year</option>
            <option value="3rd Year" className="bg-gray-800">3rd Year</option>
            <option value="4th Year" className="bg-gray-800">4th Year</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Status</option>
            <option value="active" className="bg-gray-800">✅ Active</option>
            <option value="inactive" className="bg-gray-800">❌ Inactive</option>
            <option value="suspended" className="bg-gray-800">⏸️ Suspended</option>
          </select>
        </motion.div>

        {/* Students Table */}
        <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black bg-opacity-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    ID & Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Class & Department
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Fee Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600 divide-opacity-30">
                <AnimatePresence>
                  {paginatedStudents.map((student, index) => {
                    const totalFees = student.totalFees || 0;
                    const paidFees = student.paidFees || 0;
                    const pendingAmount = totalFees - paidFees;
                    const feeStatus = pendingAmount === 0 ? 'paid' : 
                                   student.hasOverdueFees ? 'overdue' : 
                                   pendingAmount > 0 && pendingAmount < totalFees * 0.5 ? 'partial' : 'pending';
                    
                    return (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-purple-500 hover:bg-opacity-10 transition-colors duration-200"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-white font-medium">
                              {student.name}
                            </div>
                            <div className="text-gray-400 text-sm">
                              Guardian: {student.guardianName || 'N/A'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white font-mono text-sm">
                            {student.studentId}
                          </div>
                          <div className="text-gray-400 text-xs">
                            {student.email}
                          </div>
                          <div className="text-gray-400 text-xs">
                            {student.phone}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white">
                            {student.class}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {student.department}
                          </div>
                          <div className="text-gray-400 text-xs">
                            Admitted: {student.admissionDate ? formatDate(student.admissionDate) : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <StatusBadge status={student.status} size="sm" />
                            <select
                              value={student.status}
                              onChange={(e) => handleStatusChange(student.id, e.target.value)}
                              className="bg-black bg-opacity-50 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                            >
                              <option value="active" className="bg-gray-800">Active</option>
                              <option value="inactive" className="bg-gray-800">Inactive</option>
                              <option value="suspended" className="bg-gray-800">Suspended</option>
                            </select>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <StatusBadge status={feeStatus} size="sm" />
                            <div className="text-gray-400 text-xs">
                              Total: {formatCurrency(totalFees)}
                            </div>
                            <div className="text-gray-400 text-xs">
                              Paid: {formatCurrency(paidFees)}
                            </div>
                            <div className={`text-xs font-medium ${
                              pendingAmount > 0 ? 'text-red-400' : 'text-green-400'
                            }`}>
                              Pending: {formatCurrency(Math.max(0, pendingAmount))}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleViewStudent(student)}
                              className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                              title="View Details"
                            >
                              👁️
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleEditStudent(student)}
                              className="text-green-400 hover:text-green-300 transition-colors duration-200"
                              title="Edit Student"
                            >
                              ✏️
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDeleteStudent(student.id)}
                              className="text-red-400 hover:text-red-300 transition-colors duration-200"
                              title="Delete Student"
                            >
                              🗑️
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                window.location.href = `mailto:${student.email}?subject=Fee Payment Reminder`;
                              }}
                              className="text-purple-400 hover:text-purple-300 transition-colors duration-200"
                              title="Send Email"
                            >
                              ✉️
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-between items-center mt-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
          >
            <div className="text-gray-400 text-sm">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStudents.length)} of {filteredStudents.length} students
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                    currentPage === page
                      ? 'bg-purple-600 text-white'
                      : 'bg-black bg-opacity-50 text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </motion.div>
        )}

        {paginatedStudents.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">👥</div>
            <div className="text-gray-400 text-lg mb-2">
              {searchTerm || filterClass !== 'all' || filterStatus !== 'all' ? 'No matching students found' : 'No students found'}
            </div>
            <p className="text-gray-500 text-sm">
              {searchTerm || filterClass !== 'all' || filterStatus !== 'all' ? 'Try adjusting your search or filter settings.' : 'Students will appear here when they register.'}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Student Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedStudent(null);
        }}
        title={
          modalType === 'add' ? 'Add New Student' : 
          modalType === 'edit' ? 'Edit Student' : 'Student Details'
        }
        size="lg"
      >
        {modalType === 'view' && selectedStudent ? (
          <div className="space-y-6">
            {/* Student Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Name</div>
                <div className="text-white font-medium">{selectedStudent.name}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Student ID</div>
                <div className="text-white font-mono">{selectedStudent.studentId}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Email</div>
                <div className="text-white">{selectedStudent.email}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Phone</div>
                <div className="text-white">{selectedStudent.phone}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Class</div>
                <div className="text-white">{selectedStudent.class}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Department</div>
                <div className="text-white">{selectedStudent.department}</div>
              </div>
            </div>

            {/* Fee Summary */}
            <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
              <h4 className="text-white font-medium mb-3">Fee Summary</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-gray-400 text-sm">Total Fees</div>
                  <div className="text-2xl font-bold text-white">
                    {formatCurrency(selectedStudent.totalFees || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm">Paid</div>
                  <div className="text-2xl font-bold text-green-400">
                    {formatCurrency(selectedStudent.paidFees || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm">Pending</div>
                  <div className="text-2xl font-bold text-red-400">
                    {formatCurrency(Math.max(0, (selectedStudent.totalFees || 0) - (selectedStudent.paidFees || 0)))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter student name"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Student ID *
                </label>
                <input
                  type="text"
                  value={formData.studentId}
                  onChange={(e) => setFormData(prev => ({ ...prev, studentId: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter student ID"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Class *
                </label>
                <select
                  value={formData.class}
                  onChange={(e) => setFormData(prev => ({ ...prev, class: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="" className="bg-gray-800">Select Class</option>
                  <option value="1st Year" className="bg-gray-800">1st Year</option>
                  <option value="2nd Year" className="bg-gray-800">2nd Year</option>
                  <option value="3rd Year" className="bg-gray-800">3rd Year</option>
                  <option value="4th Year" className="bg-gray-800">4th Year</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Department *
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  required
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="" className="bg-gray-800">Select Department</option>
                  <option value="Computer Science" className="bg-gray-800">Computer Science</option>
                  <option value="Electronics" className="bg-gray-800">Electronics</option>
                  <option value="Mechanical" className="bg-gray-800">Mechanical</option>
                  <option value="Civil" className="bg-gray-800">Civil</option>
                  <option value="Electrical" className="bg-gray-800">Electrical</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Guardian Name
                </label>
                <input
                  type="text"
                  value={formData.guardianName}
                  onChange={(e) => setFormData(prev => ({ ...prev, guardianName: e.target.value }))}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter guardian name"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Guardian Phone
                </label>
                <input
                  type="tel"
                  value={formData.guardianPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, guardianPhone: e.target.value }))}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter guardian phone"
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                rows={3}
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                placeholder="Enter address"
              />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Admission Date
              </label>
              <input
                type="date"
                value={formData.admissionDate}
                onChange={(e) => setFormData(prev => ({ ...prev, admissionDate: e.target.value }))}
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="active" className="bg-gray-800">Active</option>
                <option value="inactive" className="bg-gray-800">Inactive</option>
                <option value="suspended" className="bg-gray-800">Suspended</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                {modalType === 'add' ? 'Add Student' : 'Update Student'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default StudentManagement;