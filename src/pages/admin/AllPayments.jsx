import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';

const AllPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await adminService.getAllPayments();
      setPayments(response.data.payments);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewPaymentDetails = (payment) => {
    setSelectedPayment(payment);
    setShowModal(true);
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'UPI':
        return '📱';
      case 'Credit Card':
        return '💳';
      case 'Debit Card':
        return '💳';
      case 'Net Banking':
        return '🏦';
      default:
        return '💰';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-400 bg-green-500 bg-opacity-20';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500 bg-opacity-20';
      case 'failed':
        return 'text-red-400 bg-red-500 bg-opacity-20';
      case 'refunded':
        return 'text-blue-400 bg-blue-500 bg-opacity-20';
      default:
        return 'text-gray-400 bg-gray-500 bg-opacity-20';
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    
    const now = new Date();
    const paymentDate = new Date(payment.paymentDate);
    let matchesDate = true;
    
    if (filterDate === 'today') {
      matchesDate = paymentDate.toDateString() === now.toDateString();
    } else if (filterDate === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = paymentDate >= weekAgo;
    } else if (filterDate === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = paymentDate >= monthAgo;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const sortedPayments = [...filteredPayments].sort((a, b) => {
    switch (sortBy) {
      case 'date_desc':
        return new Date(b.paymentDate) - new Date(a.paymentDate);
      case 'date_asc':
        return new Date(a.paymentDate) - new Date(b.paymentDate);
      case 'amount_desc':
        return b.amount - a.amount;
      case 'amount_asc':
        return a.amount - b.amount;
      case 'name_asc':
        return a.studentName.localeCompare(b.studentName);
      case 'name_desc':
        return b.studentName.localeCompare(a.studentName);
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sortedPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPayments = sortedPayments.slice(startIndex, startIndex + itemsPerPage);

  const getTotalAmount = () => {
    return sortedPayments.reduce((total, payment) => total + payment.amount, 0);
  };

  const getSuccessfulAmount = () => {
    return sortedPayments
      .filter(payment => payment.status === 'completed')
      .reduce((total, payment) => total + payment.amount, 0);
  };

  if (loading) {
    return <Loader text="Loading payments..." />;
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
              All Payments
            </h1>
            <p className="text-gray-400">
              {payments.length} total payments • {formatCurrency(getSuccessfulAmount())} successful
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-400">
              {formatCurrency(getTotalAmount())}
            </div>
            <div className="text-gray-400 text-sm">Total Amount</div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-green-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">✅</div>
            <div className="text-2xl font-bold text-green-400">
              {payments.filter(p => p.status === 'completed').length}
            </div>
            <div className="text-gray-400 text-sm">Completed</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-yellow-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">⏳</div>
            <div className="text-2xl font-bold text-yellow-400">
              {payments.filter(p => p.status === 'pending').length}
            </div>
            <div className="text-gray-400 text-sm">Pending</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-red-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">❌</div>
            <div className="text-2xl font-bold text-red-400">
              {payments.filter(p => p.status === 'failed').length}
            </div>
            <div className="text-gray-400 text-sm">Failed</div>
          </div>
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-blue-500 border-opacity-30 rounded-xl p-4">
            <div className="text-2xl mb-2">🔄</div>
            <div className="text-2xl font-bold text-blue-400">
              {payments.filter(p => p.status === 'refunded').length}
            </div>
            <div className="text-gray-400 text-sm">Refunded</div>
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
              placeholder="Search by student name, ID, or transaction ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Status</option>
            <option value="completed" className="bg-gray-800">✅ Completed</option>
            <option value="pending" className="bg-gray-800">⏳ Pending</option>
            <option value="failed" className="bg-gray-800">❌ Failed</option>
            <option value="refunded" className="bg-gray-800">🔄 Refunded</option>
          </select>
          <select
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Time</option>
            <option value="today" className="bg-gray-800">Today</option>
            <option value="week" className="bg-gray-800">This Week</option>
            <option value="month" className="bg-gray-800">This Month</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="date_desc" className="bg-gray-800">Date (Newest First)</option>
            <option value="date_asc" className="bg-gray-800">Date (Oldest First)</option>
            <option value="amount_desc" className="bg-gray-800">Amount (High to Low)</option>
            <option value="amount_asc" className="bg-gray-800">Amount (Low to High)</option>
            <option value="name_asc" className="bg-gray-800">Name (A to Z)</option>
            <option value="name_desc" className="bg-gray-800">Name (Z to A)</option>
          </select>
        </motion.div>

        {/* Payments Table */}
        <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black bg-opacity-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600 divide-opacity-30">
                <AnimatePresence>
                  {paginatedPayments.map((payment, index) => (
                    <motion.tr
                      key={payment.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-purple-500 hover:bg-opacity-10 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-white font-medium">
                            {payment.transactionId}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {payment.feeName}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-white font-medium">
                            {payment.studentName}
                          </div>
                          <div className="text-gray-400 text-sm">
                            ID: {payment.studentId}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-white font-medium">
                          {formatCurrency(payment.amount)}
                        </div>
                        {payment.lateFee > 0 && (
                          <div className="text-yellow-400 text-xs">
                            +{formatCurrency(payment.lateFee)} late fee
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">
                            {getPaymentMethodIcon(payment.paymentMethod)}
                          </span>
                          <span className="text-white text-sm">
                            {payment.paymentMethod}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={payment.status} size="sm" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-white text-sm">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </div>
                        <div className="text-gray-400 text-xs">
                          {new Date(payment.paymentDate).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => viewPaymentDetails(payment)}
                            className="text-purple-400 hover:text-purple-300 transition-colors duration-200"
                          >
                            👁️
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                              navigator.clipboard.writeText(payment.transactionId);
                              alert('Transaction ID copied to clipboard!');
                            }}
                            className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                          >
                            📋
                          </motion.button>
                          {payment.status === 'completed' && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                // Generate receipt
                                window.open(`/receipt/${payment.transactionId}`, '_blank');
                              }}
                              className="text-green-400 hover:text-green-300 transition-colors duration-200"
                            >
                              📄
                            </motion.button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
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
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedPayments.length)} of {sortedPayments.length} payments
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

        {paginatedPayments.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">💳</div>
            <div className="text-gray-400 text-lg mb-2">
              {searchTerm || filterStatus !== 'all' || filterDate !== 'all' ? 'No matching payments found' : 'No payments found'}
            </div>
            <p className="text-gray-500 text-sm">
              {searchTerm || filterStatus !== 'all' || filterDate !== 'all' ? 'Try adjusting your search or filter settings.' : 'Payments will appear here when students make transactions.'}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={`Payment Details - ${selectedPayment.transactionId}`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Status */}
            <div className="flex justify-between items-center bg-black bg-opacity-30 rounded-lg p-4 border border-purple-500 border-opacity-30">
              <div>
                <div className="text-gray-400 text-sm">Status</div>
                <StatusBadge status={selectedPayment.status} />
              </div>
              <div className="text-right">
                <div className="text-gray-400 text-sm">Amount</div>
                <div className="text-2xl font-bold text-green-400">
                  {formatCurrency(selectedPayment.amount)}
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Transaction ID</div>
                <div className="text-white font-mono text-sm">{selectedPayment.transactionId}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Payment Method</div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getPaymentMethodIcon(selectedPayment.paymentMethod)}</span>
                  <span className="text-white">{selectedPayment.paymentMethod}</span>
                </div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Payment Date</div>
                <div className="text-white">{formatDateTime(selectedPayment.paymentDate)}</div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-1">Fee Type</div>
                <div className="text-white">{selectedPayment.feeName}</div>
              </div>
            </div>

            {/* Student Info */}
            <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
              <h4 className="text-white font-medium mb-3">Student Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400 block">Name</span>
                  <span className="text-white">{selectedPayment.studentName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Student ID</span>
                  <span className="text-white">{selectedPayment.studentId}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Email</span>
                  <span className="text-white">{selectedPayment.studentEmail}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Phone</span>
                  <span className="text-white">{selectedPayment.studentPhone}</span>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            {selectedPayment.lateFee > 0 && (
              <div className="bg-yellow-500 bg-opacity-20 border border-yellow-500 border-opacity-30 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-yellow-400">Late Fee Applied:</span>
                  <span className="text-yellow-400 font-medium">
                    {formatCurrency(selectedPayment.lateFee)}
                  </span>
                </div>
              </div>
            )}

            {selectedPayment.notes && (
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <div className="text-gray-400 text-sm mb-2">Notes</div>
                <div className="text-white">{selectedPayment.notes}</div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedPayment.transactionId);
                  alert('Transaction ID copied to clipboard!');
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
              >
                Copy Transaction ID
              </button>
              <button
                onClick={() => {
                  window.open(`/receipt/${selectedPayment.transactionId}`, '_blank');
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                View Receipt
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                Print Details
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AllPayments;