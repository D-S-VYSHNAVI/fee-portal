import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';

const ManageFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    amount: '',
    dueDate: '',
    lateFee: '',
    description: '',
    applicableClasses: [],
    isActive: true
  });

  const categories = ['Tuition', 'Examination', 'Library', 'Laboratory', 'Sports', 'Transportation', 'Hostel', 'Miscellaneous'];
  const classes = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'All Classes'];

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const response = await adminService.getFeeStructure();
      setFees(response.data.fees);
    } catch (error) {
      console.error('Error fetching fees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingFee) {
        const response = await adminService.updateFee(editingFee.id, formData);
        setFees(fees.map(fee => fee.id === editingFee.id ? response.data.fee : fee));
      } else {
        const response = await adminService.createFee(formData);
        setFees([response.data.fee, ...fees]);
      }
      
      setShowModal(false);
      setEditingFee(null);
      setFormData({
        name: '',
        category: '',
        amount: '',
        dueDate: '',
        lateFee: '',
        description: '',
        applicableClasses: [],
        isActive: true
      });
    } catch (error) {
      console.error('Error saving fee:', error);
      alert('Failed to save fee. Please try again.');
    }
  };

  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData({
      name: fee.name,
      category: fee.category,
      amount: fee.amount,
      dueDate: fee.dueDate,
      lateFee: fee.lateFee || '',
      description: fee.description || '',
      applicableClasses: fee.applicableClasses || [],
      isActive: fee.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (feeId) => {
    if (window.confirm('Are you sure you want to delete this fee?')) {
      try {
        await adminService.deleteFee(feeId);
        setFees(fees.filter(fee => fee.id !== feeId));
      } catch (error) {
        console.error('Error deleting fee:', error);
        alert('Failed to delete fee. Please try again.');
      }
    }
  };

  const toggleStatus = async (feeId, currentStatus) => {
    try {
      const response = await adminService.toggleFeeStatus(feeId, !currentStatus);
      setFees(fees.map(fee => fee.id === feeId ? response.data.fee : fee));
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const handleClassChange = (className) => {
    setFormData(prev => ({
      ...prev,
      applicableClasses: prev.applicableClasses.includes(className)
        ? prev.applicableClasses.filter(c => c !== className)
        : [...prev.applicableClasses, className]
    }));
  };

  const filteredFees = fees.filter(fee => {
    const matchesSearch = fee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fee.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || fee.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <Loader text="Loading fee structure..." />;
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
              Manage Fees
            </h1>
            <p className="text-gray-400">
              {fees.length} total fees • {fees.filter(f => f.isActive).length} active
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
          >
            Add New Fee
          </motion.button>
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
              placeholder="Search fees by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category} className="bg-gray-800">{category}</option>
            ))}
          </select>
        </motion.div>

        {/* Fees Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {filteredFees.map((fee, index) => (
              <motion.div
                key={fee.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 shadow-lg shadow-purple-500/10"
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <StatusBadge status={fee.isActive ? 'active' : 'inactive'} size="sm" />
                  <div className="flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(fee);
                      }}
                      className="text-purple-400 hover:text-purple-300 transition-colors duration-200"
                    >
                      ✏️
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(fee.id);
                      }}
                      className="text-red-400 hover:text-red-300 transition-colors duration-200"
                    >
                      🗑️
                    </motion.button>
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-white font-semibold mb-2 line-clamp-2">
                  {fee.name}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Amount:</span>
                    <span className="text-green-400 font-medium">
                      {formatCurrency(fee.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Category:</span>
                    <span className="text-white">{fee.category}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Due Date:</span>
                    <span className="text-white">
                      {new Date(fee.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  {fee.lateFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Late Fee:</span>
                      <span className="text-yellow-400">
                        {formatCurrency(fee.lateFee)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Classes */}
                {fee.applicableClasses && fee.applicableClasses.length > 0 && (
                  <div className="mb-4">
                    <p className="text-gray-400 text-xs mb-2">Applicable Classes:</p>
                    <div className="flex flex-wrap gap-1">
                      {fee.applicableClasses.slice(0, 3).map((className, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-purple-600 bg-opacity-20 text-purple-300 text-xs rounded-full"
                        >
                          {className}
                        </span>
                      ))}
                      {fee.applicableClasses.length > 3 && (
                        <span className="px-2 py-1 bg-purple-600 bg-opacity-20 text-purple-300 text-xs rounded-full">
                          +{fee.applicableClasses.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-600 border-opacity-30">
                  <span className="text-gray-400 text-xs">
                    {formatDateTime(fee.createdAt)}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStatus(fee.id, fee.isActive);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors duration-200 ${
                      fee.isActive
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {fee.isActive ? 'Deactivate' : 'Activate'}
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredFees.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">💰</div>
            <div className="text-gray-400 text-lg mb-2">
              {searchTerm || filterCategory !== 'all' ? 'No matching fees found' : 'No fees found'}
            </div>
            <p className="text-gray-500 text-sm">
              {searchTerm || filterCategory !== 'all' ? 'Try adjusting your search or filter settings.' : 'Create your first fee to get started.'}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Fee Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingFee(null);
          setFormData({
            name: '',
            category: '',
            amount: '',
            dueDate: '',
            lateFee: '',
            description: '',
            applicableClasses: [],
            isActive: true
          });
        }}
        title={editingFee ? 'Edit Fee' : 'Add New Fee'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Fee Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Tuition Fee"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="" className="bg-gray-800">Select category</option>
                {categories.map(category => (
                  <option key={category} value={category} className="bg-gray-800">{category}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Amount (₹) *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                required
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Due Date *
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                required
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Late Fee (₹)
              </label>
              <input
                type="number"
                value={formData.lateFee}
                onChange={(e) => setFormData({...formData, lateFee: e.target.value})}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <select
                value={formData.isActive}
                onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="true" className="bg-gray-800">Active</option>
                <option value="false" className="bg-gray-800">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              placeholder="Brief description of this fee..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Applicable Classes
            </label>
            <div className="grid grid-cols-2 gap-2">
              {classes.map(className => (
                <label key={className} className="flex items-center space-x-2 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={formData.applicableClasses.includes(className)}
                    onChange={() => handleClassChange(className)}
                    className="rounded border-gray-600 bg-black text-purple-600 focus:ring-purple-500"
                  />
                  <span>{className}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                setEditingFee(null);
                setFormData({
                  name: '',
                  category: '',
                  amount: '',
                  dueDate: '',
                  lateFee: '',
                  description: '',
                  applicableClasses: [],
                  isActive: true
                });
              }}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              {editingFee ? 'Update Fee' : 'Create Fee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageFees;