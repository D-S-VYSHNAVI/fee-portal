import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { studentService } from '../../services/student';
import { formatCurrency } from '../../utils/currency';
import { formatDate, getDaysUntilDue } from '../../utils/date';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const CountUp = ({ end, duration = 2, prefix = '', suffix = '' }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [end, duration]);

  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
};

const DashboardCard = ({ title, value, subtitle, icon, gradient, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: delay, duration: 0.5 }}
    className={`${gradient} p-6 rounded-2xl border border-purple-500 border-opacity-30 backdrop-blur-sm shadow-lg shadow-purple-500/20`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-300 mb-1">{title}</p>
        <p className="text-2xl font-bold text-white mb-1">
          <CountUp end={value} prefix="₹" />
        </p>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  </motion.div>
);

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setDashboardData({
        totalFees: 150000,
        paidFees: 125000,
        pendingFees: 25000,
        upcomingDue: {
          amount: 15000,
          dueDate: '2024-02-15',
          title: 'Semester 2 Tuition Fee',
        },
        recentTransactions: [
          {
            id: 1,
            title: 'Semester 1 Tuition Fee',
            amount: 50000,
            date: '2024-01-15',
            status: 'paid',
            receiptId: 'RCP-001',
          },
          {
            id: 2,
            title: 'Library Fee',
            amount: 2000,
            date: '2024-01-10',
            status: 'paid',
            receiptId: 'RCP-002',
          },
          {
            id: 3,
            title: 'Examination Fee',
            amount: 3000,
            status: 'pending',
            dueDate: '2024-02-01',
          },
        ],
        feeProgress: {
          paid: 83.3,
          pending: 16.7,
        },
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <div className="text-red-400">{error}</div>;

  const { totalFees, paidFees, pendingFees, upcomingDue, recentTransactions, feeProgress } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
      >
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Welcome back, Student! 👋
        </h1>
        <p className="text-gray-300">
          Here's your fee payment overview and recent activity.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title="Total Fees"
          value={totalFees}
          icon="💰"
          gradient="bg-gradient-to-br from-purple-600 to-purple-800"
          delay={0.1}
        />
        <DashboardCard
          title="Paid Fees"
          value={paidFees}
          subtitle={`${feeProgress.paid}% completed`}
          icon="✅"
          gradient="bg-gradient-to-br from-green-600 to-green-800"
          delay={0.2}
        />
        <DashboardCard
          title="Pending Fees"
          value={pendingFees}
          subtitle={`${feeProgress.pending}% remaining`}
          icon="⏳"
          gradient="bg-gradient-to-br from-orange-600 to-orange-800"
          delay={0.3}
        />
      </div>

      {/* Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Fee Payment Progress</h3>
          <span className="text-sm text-gray-400">{feeProgress.paid}% Complete</span>
        </div>
        
        <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${feeProgress.paid}%` }}
            transition={{ duration: 1, delay: 0.5 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full shadow-lg shadow-purple-500/25"
          />
        </div>
        
        <div className="flex justify-between text-sm text-gray-400">
          <span>Paid: {formatCurrency(paidFees)}</span>
          <span>Remaining: {formatCurrency(pendingFees)}</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Due */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Upcoming Due</h3>
            <span className="text-2xl">⏰</span>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-purple-600 bg-opacity-20 rounded-lg border border-purple-500 border-opacity-30">
              <h4 className="font-medium text-white mb-2">{upcomingDue.title}</h4>
              <p className="text-2xl font-bold text-purple-400 mb-2">
                {formatCurrency(upcomingDue.amount)}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  Due: {formatDate(upcomingDue.dueDate)}
                </span>
                <span className="text-sm text-yellow-400">
                  {getDaysUntilDue(upcomingDue.dueDate)} days left
                </span>
              </div>
            </div>
            
            <Link
              to="/student/pay-fee"
              className="w-full inline-flex justify-center items-center px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg transition-all duration-200 shadow-lg shadow-purple-500/25"
            >
              Pay Now 💳
            </Link>
          </div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
            <Link
              to="/student/transactions"
              className="text-purple-400 hover:text-purple-300 text-sm transition-colors duration-200"
            >
              View All →
            </Link>
          </div>
          
          <div className="space-y-3">
            <AnimatePresence>
              {recentTransactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-black bg-opacity-20 rounded-lg border border-gray-700 hover:border-purple-500 transition-colors duration-200"
                >
                  <div>
                    <p className="font-medium text-white text-sm">{transaction.title}</p>
                    <p className="text-xs text-gray-400">{formatDate(transaction.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold text-sm ${
                      transaction.status === 'paid' ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      {formatCurrency(transaction.amount)}
                    </p>
                    <StatusBadge status={transaction.status} size="sm" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;