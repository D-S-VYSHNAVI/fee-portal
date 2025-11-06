import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { studentService } from '../../services/student';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';

const ReceiptView = () => {
  const { receiptId } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchReceipt();
  }, [receiptId]);

  const fetchReceipt = async () => {
    try {
      const response = await studentService.getReceipt(receiptId);
      setReceipt(response.data.receipt);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      navigate('/student/transactions');
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async () => {
    setDownloading(true);
    try {
      const response = await studentService.downloadReceipt(receiptId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt_${receiptId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading receipt:', error);
    } finally {
      setDownloading(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  if (loading) {
    return <Loader text="Loading receipt..." />;
  }

  if (!receipt) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Fee Receipt
          </h1>
          <div className="flex space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={printReceipt}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Print
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadReceipt}
              disabled={downloading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {downloading ? 'Downloading...' : 'Download PDF'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/student/transactions')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200"
            >
              Back
            </motion.button>
          </div>
        </div>

        {/* Receipt Content */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-8 shadow-xl shadow-purple-500/10"
        >
          {/* Institution Header */}
          <div className="text-center mb-8 border-b border-purple-500 border-opacity-30 pb-6">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                <span className="text-white font-bold text-2xl">₹</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Online Fee Payment System
            </h2>
            <p className="text-gray-400">
              Fee Payment Receipt
            </p>
          </div>

          {/* Receipt Details */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">
                Receipt Information
              </h3>
              <div className="flex justify-between">
                <span className="text-gray-400">Receipt ID:</span>
                <span className="text-white font-mono">{receipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Transaction ID:</span>
                <span className="text-white font-mono">{receipt.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Date & Time:</span>
                <span className="text-white">{formatDateTime(receipt.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Status:</span>
                <StatusBadge status={receipt.status} />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">
                Student Information
              </h3>
              <div className="flex justify-between">
                <span className="text-gray-400">Name:</span>
                <span className="text-white">{receipt.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Student ID:</span>
                <span className="text-white">{receipt.studentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Course:</span>
                <span className="text-white">{receipt.course}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Semester:</span>
                <span className="text-white">{receipt.semester}</span>
              </div>
            </div>
          </div>

          {/* Fee Details */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-purple-400 mb-4">
              Fee Details
            </h3>
            <div className="bg-black bg-opacity-50 rounded-lg p-4 border border-purple-500 border-opacity-20">
              <div className="space-y-2">
                {receipt.fees.map((fee, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-300">{fee.name}:</span>
                    <span className="text-white">{formatCurrency(fee.amount)}</span>
                  </div>
                ))}
                {receipt.lateFee > 0 && (
                  <div className="flex justify-between text-sm text-red-400">
                    <span>Late Fee:</span>
                    <span>{formatCurrency(receipt.lateFee)}</span>
                  </div>
                )}
                <div className="border-t border-purple-500 border-opacity-30 pt-2 mt-2">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-purple-400">Total Amount:</span>
                    <span className="text-purple-400">
                      {formatCurrency(receipt.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">
                Payment Information
              </h3>
              <div className="flex justify-between">
                <span className="text-gray-400">Payment Method:</span>
                <span className="text-white capitalize">{receipt.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Payment ID:</span>
                <span className="text-white font-mono text-sm">{receipt.paymentId}</span>
              </div>
              {receipt.paymentReference && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Reference:</span>
                  <span className="text-white font-mono text-sm">{receipt.paymentReference}</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">
                Contact Information
              </h3>
              <div className="flex justify-between">
                <span className="text-gray-400">Institution:</span>
                <span className="text-white">{receipt.institutionName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Contact:</span>
                <span className="text-white">{receipt.institutionContact}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email:</span>
                <span className="text-white text-sm">{receipt.institutionEmail}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center border-t border-purple-500 border-opacity-30 pt-6">
            <p className="text-gray-400 text-sm mb-2">
              This is a computer-generated receipt. No signature required.
            </p>
            <p className="text-gray-500 text-xs">
              Generated on {new Date().toLocaleString()} | For queries, contact {receipt.institutionContact}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ReceiptView;