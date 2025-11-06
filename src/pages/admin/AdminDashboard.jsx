import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { adminService } from '../../services/admin';
import { formatCurrency, formatCurrencyShort } from '../../utils/currency';
import { formatDate } from '../../utils/date';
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

const DashboardCard = ({ title, value, subtitle, icon, gradient, delay = 0, isCurrency = true }) => (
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
          {isCurrency ? (
            <CountUp end={value} prefix="₹" />
          ) : (
            <CountUp end={value} />
          )}
        </p>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black bg-opacity-80 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-lg p-3 shadow-lg">
        <p className="text-gray-300 text-sm">{label}</p>
        <p className="text-white font-semibold">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

const AdminDashboard = () => {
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
        todaysRevenue: 125000,
        totalPaid: 2500000,
        pendingDues: 750000,
        totalStudents: 1250,
        monthlyData: [
          { name: 'Jan', revenue: 180000 },
          { name: 'Feb', revenue: 220000 },
          { name: 'Mar', revenue: 190000 },
          { name: 'Apr', revenue: 240000 },
          { name: 'May', revenue: 210000 },
          { name: 'Jun', revenue: 280000 },
          { name: 'Jul', revenue: 260000 },
          { name: 'Aug', revenue: 300000 },
          { name: 'Sep', revenue: 250000 },
          { name: 'Oct', revenue: 270000 },
          { name: 'Nov', revenue: 290000 },
          { name: 'Dec', revenue: 310000 },
        ],
        feeCategories: [
          { name: 'Tuition Fee', value: 45, color: '#8B5CF6' },
          { name: 'Hostel Fee', value: 25, color: '#EC4899' },
          { name: 'Exam Fee', value: 15, color: '#3B82F6' },
          { name: 'Library Fee', value: 10, color: '#10B981' },
          { name: 'Other', value: 5, color: '#F59E0B' },
        ],
        recentActivity: [
          {
            id: 1,
            student: 'John Doe',
            amount: 50000,
            type: 'Tuition Fee',
            date: '2024-01-15',
            status: 'completed',
          },
          {
            id: 2,
            student: 'Jane Smith',
            amount: 25000,
            type: 'Hostel Fee',
            date: '2024-01-14',
            status: 'completed',
          },
          {
            id: 3,
            student: 'Mike Johnson',
            amount: 3000,
            type: 'Exam Fee',
            date: '2024-01-13',
            status: 'pending',
          },
        ],
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <div className="text-red-400">{error}</div>;

  const { todaysRevenue, totalPaid, pendingDues, totalStudents, monthlyData, feeCategories, recentActivity } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
      >
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Admin Dashboard 👋
        </h1>
        <p className="text-gray-300">
          Overview of fee collections and student payments.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Today's Revenue"
          value={todaysRevenue}
          icon="💰"
          gradient="bg-gradient-to-br from-green-600 to-green-800"
          delay={0.1}
        />
        <DashboardCard
          title="Total Paid"
          value={totalPaid}
          icon="✅"
          gradient="bg-gradient-to-br from-blue-600 to-blue-800"
          delay={0.2}
        />
        <DashboardCard
          title="Pending Dues"
          value={pendingDues}
          icon="⏳"
          gradient="bg-gradient-to-br from-orange-600 to-orange-800"
          delay={0.3}
        />
        <DashboardCard
          title="Total Students"
          value={totalStudents}
          subtitle="Active students"
          icon="👥"
          gradient="bg-gradient-to-br from-purple-600 to-purple-800"
          delay={0.4}
          isCurrency={false}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#8B5CF6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Fee Category Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Fee Category Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={feeCategories}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {feeCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {feeCategories.map((category, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <span className="text-sm text-gray-300">{category.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-2xl p-6 shadow-lg shadow-purple-500/20"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          <button className="text-purple-400 hover:text-purple-300 text-sm transition-colors duration-200">
            View All →
          </button>
        </div>
        
        <div className="space-y-3">
          {recentActivity.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="flex items-center justify-between p-4 bg-black bg-opacity-20 rounded-lg border border-gray-700 hover:border-purple-500 transition-colors duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {activity.student.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-white">{activity.student}</p>
                  <p className="text-sm text-gray-400">{activity.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${
                  activity.status === 'completed' ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {formatCurrency(activity.amount)}
                </p>
                <p className="text-xs text-gray-400">{formatDate(activity.date)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;