import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { studentService } from '../../services/student';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency } from '../../utils/currency';

const PayFee = () => {
  const [pendingFees, setPendingFees] = useState([]);
  const [selectedFees, setSelectedFees] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingFees();
  }, []);

  const fetchPendingFees = async () => {
    try {
      const response = await studentService.getPendingFees();
      setPendingFees(response.data.fees);
    } catch (error) {
      console.error('Error fetching pending fees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFeeSelection = (feeId) => {
    setSelectedFees(prev => {
      if (prev.includes(feeId)) {
        return prev.filter(id => id !== feeId);
      } else {
        return [...prev, feeId];
      }
    });
  };

  const getSelectedFeesTotal = () => {
    return pendingFees
      .filter(fee => selectedFees.includes(fee.id))
      .reduce((total, fee) => total + fee.amount + (fee.lateFee || 0), 0);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (selectedFees.length === 0) {
      alert('Please select at least one fee to pay');
      return;
    }

    setProcessing(true);
    
    try {
      const paymentData = {
        feeIds: selectedFees,
        paymentMethod,
        amount: getSelectedFeesTotal(),
      };
      
      const response = await studentService.processPayment(paymentData);
      
      if (response.data.success) {
        alert('Payment processed successfully!');
        fetchPendingFees();
        setSelectedFees([]);
      }
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <Loader text="Loading pending fees..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Pay Fees
          </h1>
          <p className="text-gray-400">
            Select fees and choose payment method
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Fee Selection */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 mb-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Pending Fees
              </h2>
              
              {pendingFees.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">
                    No pending fees
                  </div>
                  <p className="text-gray-500 text-sm">
                    All your fees are up to date!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingFees.map((fee, index) => (
                    <motion.div
                      key={fee.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-lg border transition-all duration-200 ${
                        selectedFees.includes(fee.id)
                          ? 'bg-purple-500 bg-opacity-20 border-purple-500 border-opacity-50'
                          : 'bg-black bg-opacity-20 border-gray-600 border-opacity-30'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          id={`fee-${fee.id}`}
                          checked={selectedFees.includes(fee.id)}
                          onChange={() => handleFeeSelection(fee.id)}
                          className="mt-1 w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="text-white font-medium">{fee.name}</h3>
                              <p className="text-gray-400 text-sm">{fee.description}</p>
                            </div>
                            <StatusBadge status="pending" size="sm" />
                          </div>
                          
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Amount:</span>
                            <span className="text-white font-semibold">
                              {formatCurrency(fee.amount)}
                            </span>
                          </div>
                          
                          {fee.lateFee > 0 && (
                            <div className="flex justify-between text-sm mt-1">
                              <span className="text-gray-400">Late Fee:</span>
                              <span className="text-red-400 font-semibold">
                                {formatCurrency(fee.lateFee)}
                              </span>
                            </div>
                          )}
                          
                          <div className="flex justify-between text-sm mt-1">
                            <span className="text-gray-400">Due Date:</span>
                            <span className="text-white">
                              {new Date(fee.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                          
                          {selectedFees.includes(fee.id) && (
                            <div className="mt-2 pt-2 border-t border-gray-600 border-opacity-30">
                              <div className="flex justify-between text-sm font-semibold">
                                <span className="text-purple-400">Total:</span>
                                <span className="text-purple-400">
                                  {formatCurrency(fee.amount + (fee.lateFee || 0))}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Payment Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 sticky top-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Payment Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Selected Fees:</span>
                  <span className="text-white">{selectedFees.length}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal:</span>
                  <span className="text-white">
                    {formatCurrency(getSelectedFeesTotal())}
                  </span>
                </div>
                
                <div className="border-t border-gray-600 border-opacity-30 pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-purple-400">Total Amount:</span>
                    <span className="text-purple-400">
                      {formatCurrency(getSelectedFeesTotal())}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-6">
                <h3 className="text-white font-medium mb-3">Payment Method</h3>
                <div className="space-y-2">
                  {[
                    { id: 'upi', name: 'UPI', icon: '📱' },
                    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
                    { id: 'netbanking', name: 'Net Banking', icon: '🏦' },
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                        paymentMethod === method.id
                          ? 'bg-purple-500 bg-opacity-20 border-purple-500 border-opacity-50'
                          : 'bg-black bg-opacity-20 border-gray-600 border-opacity-30 hover:bg-opacity-30'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="sr-only"
                      />
                      <span className="mr-3">{method.icon}</span>
                      <span className="text-white">{method.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePayment}
                disabled={selectedFees.length === 0 || processing}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {processing ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  `Pay ${formatCurrency(getSelectedFeesTotal())}`
                )}
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PayFee;