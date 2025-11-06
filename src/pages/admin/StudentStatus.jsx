import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';

const StudentStatus = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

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

  const viewStudentDetails = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const getOverallStatus = (student) => {
    const totalFees = student.totalFees || 0;
    const paidFees = student.paidFees || 0;
    const pendingFees = totalFees - paidFees;

    if (pendingFees === 0) return 'paid';
    if (pendingFees > 0 && pendingFees < totalFees * 0.5) return 'partial';
    if (student.hasOverdueFees) return 'overdue';
    return 'pending';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'text-green-400 bg-green-500 bg-opacity-20';
      case 'partial':
        return 'text-yellow-400 bg-yellow-500 bg-opacity-20';
      case 'overdue':
        return 'text-red-400 bg-red-500 bg-opacity-20';
      case 'pending':
        return 'text-blue-400 bg-blue-500 bg-opacity-20';
      default:
        return 'text-gray-400 bg-gray-500 bg-opacity-20';
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClass = filterClass === 'all' || student.class === filterClass;
    const matchesStatus = filterStatus === 'all' || getOverallStatus(student) === filterStatus;
    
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
    return filteredStudents.filter(student => getOverallStatus(student) === 'overdue').length;
  };

  if (loading) {
    return <Loader text="Loading student status..." />;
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
              Student Status
            </h1>
            <p className="text-gray-400">
              {students.length} total students • {getOverdueStudents()} overdue
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-red-400">
              {formatCurrency(getTotalPendingAmount())}
            </div>
            <div className="text-gray-400 text-sm">Total Pending</div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-green-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">✅</div>
            <div className="text-2xl font-bold text-green-400">
              {filteredStudents.filter(s => getOverallStatus(s) === 'paid').length}
            </div>
            <div className="text-gray-400 text-sm">Fully Paid</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-yellow-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">🟡</div>
            <div className="text-2xl font-bold text-yellow-400">
              {filteredStudents.filter(s => getOverallStatus(s) === 'partial').length}
            </div>
            <div className="text-gray-400 text-sm">Partially Paid</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-blue-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">⏳</div>
            <div className="text-2xl font-bold text-blue-400">
              {filteredStudents.filter(s => getOverallStatus(s) === 'pending').length}
            </div>
            <div className="text-gray-400 text-sm">Not Started</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-red-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">🔴</div>
            <div className="text-2xl font-bold text-red-400">
              {getOverdueStudents()}
            </div>
            <div className="text-gray-400 text-sm">Overdue</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">📊</div>
            <div className="text-2xl font-bold text-purple-400">
              {filteredStudents.length}
            </div>
            <div className="text-gray-400 text-sm">Total Students</div>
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
              placeholder="Search by name, ID, or email..."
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
            <option value="paid" className="bg-gray-800">✅ Fully Paid</option>
            <option value="partial" className="bg-gray-800">🟡 Partially Paid</option>
            <option value="pending" className="bg-gray-800">⏳ Not Started</option>
            <option value="overdue" className="bg-gray-800">🔴 Overdue</option>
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
                    Class
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Fee Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Total Fees
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Pending
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Last Payment
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600 divide-opacity-30">
                <AnimatePresence>
                  {paginatedStudents.map((student, index) => {
                    const status = getOverallStatus(student);
                    const pendingAmount = (student.totalFees || 0) - (student.paidFees || 0);
                    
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
                              ID: {student.studentId}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white">
                            {student.class}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {student.department}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white text-sm">
                            {student.email}
                          </div>
                          <div className="text-gray-400 text-xs">
                            {student.phone}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white font-medium">
                            {formatCurrency(student.totalFees || 0)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-green-400 font-medium">
                            {formatCurrency(student.paidFees || 0)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`font-medium ${
                            pendingAmount > 0 ? 'text-red-400' : 'text-green-400'
                          }`}>
                            {formatCurrency(Math.max(0, pendingAmount))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-white text-sm">
                            {student.lastPaymentDate 
                              ? new Date(student.lastPaymentDate).toLocaleDateString()
                              : 'No payments'
                            }
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => viewStudentDetails(student)}
                              className="text-purple-400 hover:text-purple-300 transition-colors duration-200"
                            >
                              👁️
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                navigator.clipboard.writeText(student.studentId);
                                alert('Student ID copied to clipboard!');
                              }}
                              className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                            >
                              📋
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                window.location.href = `mailto:${student.email}?subject=Fee Payment Reminder`;
                              }}
                              className="text-green-400 hover:text-green-300 transition-colors duration-200"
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

      {/* Student Details Modal */}
      {selectedStudent && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={`Student Details - ${selectedStudent.name}`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center bg-black bg-opacity-30 rounded-lg p-4 border border-purple-500 border-opacity-30">
              <div>
                <div className="text-gray-400 text-sm">Fee Status</div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(getOverallStatus(selectedStudent))}`}>
                  {getOverallStatus(selectedStudent).charAt(0).toUpperCase() + getOverallStatus(selectedStudent).slice(1)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-gray-400 text-sm">Student ID</div>
                <div className="text-white font-mono">{selectedStudent.studentId}</div>
              </div>
            </div>

            {/* Student Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Name</div>
                <div className="text-white font-medium">{selectedStudent.name}</div>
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
              
              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Payment Progress</span>
                  <span>
                    {selectedStudent.totalFees > 0 
                      ? Math.round(((selectedStudent.paidFees || 0) / selectedStudent.totalFees) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${selectedStudent.totalFees > 0 
                        ? Math.min(100, ((selectedStudent.paidFees || 0) / selectedStudent.totalFees) * 100)
                        : 0}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            {selectedStudent.recentTransactions && selectedStudent.recentTransactions.length > 0 && (
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <h4 className="text-white font-medium mb-3">Recent Transactions</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedStudent.recentTransactions.map((transaction, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-black bg-opacity-20 rounded-lg">
                      <div>
                        <div className="text-white text-sm">{transaction.feeName}</div>
                        <div className="text-gray-400 text-xs">{formatDateTime(transaction.date)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-green-400 text-sm font-medium">{formatCurrency(transaction.amount)}</div>
                        <div className="text-gray-400 text-xs">{transaction.transactionId}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedStudent.studentId);
                  alert('Student ID copied to clipboard!');
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
              >
                Copy Student ID
              </button>
              <button
                onClick={() => {
                  window.location.href = `mailto:${selectedStudent.email}?subject=Fee Payment Reminder&body=Dear ${selectedStudent.name},%0A%0AYou have pending fees of ${formatCurrency(Math.max(0, (selectedStudent.totalFees || 0) - (selectedStudent.paidFees || 0)))}. Please make the payment at your earliest convenience.%0A%0AThank you.`;
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                Send Reminder
              </button>
              <button
                onClick={() => {
                  window.open(`/admin/payments?studentId=${selectedStudent.studentId}`, '_blank');
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                View All Payments
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentStatus;