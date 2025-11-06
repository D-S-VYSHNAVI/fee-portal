import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import { formatDateTime } from '../../utils/date';

const ActivityLog = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await adminService.getActivityLog();
      setActivities(response.data.activities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'login':
        return '🔐';
      case 'logout':
        return '🚪';
      case 'payment':
        return '💰';
      case 'fee_creation':
        return '📝';
      case 'fee_update':
        return '✏️';
      case 'student_creation':
        return '👤';
      case 'student_update':
        return '🔄';
      case 'student_delete':
        return '🗑️';
      case 'bulk_upload':
        return '📊';
      case 'reminder_sent':
        return '⏰';
      case 'password_reset':
        return '🔑';
      case 'profile_update':
        return '👨‍💼';
      default:
        return '📋';
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'login':
      case 'logout':
        return 'text-blue-400';
      case 'payment':
        return 'text-green-400';
      case 'fee_creation':
      case 'fee_update':
        return 'text-purple-400';
      case 'student_creation':
      case 'student_update':
      case 'student_delete':
        return 'text-orange-400';
      case 'bulk_upload':
        return 'text-pink-400';
      case 'reminder_sent':
        return 'text-yellow-400';
      case 'password_reset':
        return 'text-red-400';
      case 'profile_update':
        return 'text-cyan-400';
      default:
        return 'text-gray-400';
    }
  };

  const getActivityDescription = (activity) => {
    const { type, details } = activity;
    
    switch (type) {
      case 'login':
        return `${details.userType} logged in successfully`;
      case 'logout':
        return `${details.userType} logged out`;
      case 'payment':
        return `Payment of ${details.amount} received from ${details.studentName} (${details.studentId})`;
      case 'fee_creation':
        return `Fee "${details.feeType}" created for ${details.class} - ${details.department}`;
      case 'fee_update':
        return `Fee "${details.feeType}" updated for ${details.class} - ${details.department}`;
      case 'student_creation':
        return `Student ${details.studentName} (${details.studentId}) created`;
      case 'student_update':
        return `Student ${details.studentName} (${details.studentId}) profile updated`;
      case 'student_delete':
        return `Student ${details.studentName} (${details.studentId}) deleted`;
      case 'bulk_upload':
        return `Bulk upload completed: ${details.successCount} successful, ${details.errorCount} failed`;
      case 'reminder_sent':
        return `Reminder sent to ${details.recipientCount} students for ${details.feeType}`;
      case 'password_reset':
        return `Password reset for ${details.userType} ${details.userName}`;
      case 'profile_update':
        return `Profile updated for ${details.userType} ${details.userName}`;
      default:
        return `${type} activity performed`;
    }
  };

  const isDateInRange = (date, range) => {
    const activityDate = new Date(date);
    const now = new Date();
    
    switch (range) {
      case 'today':
        return activityDate.toDateString() === now.toDateString();
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return activityDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return activityDate >= monthAgo;
      default:
        return true;
    }
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = 
      activity.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.user?.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getActivityDescription(activity).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || activity.type === filterType;
    const matchesUser = filterUser === 'all' || activity.user?.role === filterUser;
    const matchesDate = filterDateRange === 'all' || isDateInRange(activity.timestamp, filterDateRange);
    
    return matchesSearch && matchesType && matchesUser && matchesDate;
  });

  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedActivities = filteredActivities.slice(startIndex, startIndex + itemsPerPage);

  const getActivityStats = () => {
    const today = new Date().toDateString();
    const todayActivities = activities.filter(a => new Date(a.timestamp).toDateString() === today);
    
    return {
      total: activities.length,
      today: todayActivities.length,
      logins: activities.filter(a => a.type === 'login').length,
      payments: activities.filter(a => a.type === 'payment').length,
      recent: activities.filter(a => {
        const activityDate = new Date(a.timestamp);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return activityDate >= weekAgo;
      }).length
    };
  };

  const stats = getActivityStats();

  if (loading) {
    return <Loader text="Loading activity log..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Activity Log
            </h1>
            <p className="text-gray-400">
              {stats.total} total activities • {stats.today} today • {stats.recent} this week
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchActivities}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
          >
            🔄 Refresh
          </motion.button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-blue-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-blue-400 text-2xl">📊</div>
              <div className="text-blue-400 text-sm">Total</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.total}
            </div>
            <div className="text-gray-400 text-sm">All Activities</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-green-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-green-400 text-2xl">📅</div>
              <div className="text-green-400 text-sm">Today</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.today}
            </div>
            <div className="text-gray-400 text-sm">Activities Today</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-yellow-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-yellow-400 text-2xl">🔐</div>
              <div className="text-yellow-400 text-sm">Logins</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.logins}
            </div>
            <div className="text-gray-400 text-sm">Total Logins</div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-purple-400 text-2xl">💰</div>
              <div className="text-purple-400 text-sm">Payments</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.payments}
            </div>
            <div className="text-gray-400 text-sm">Total Payments</div>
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
              placeholder="Search by user, email, or activity description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Types</option>
            <option value="login" className="bg-gray-800">🔐 Login</option>
            <option value="logout" className="bg-gray-800">🚪 Logout</option>
            <option value="payment" className="bg-gray-800">💰 Payment</option>
            <option value="fee_creation" className="bg-gray-800">📝 Fee Creation</option>
            <option value="fee_update" className="bg-gray-800">✏️ Fee Update</option>
            <option value="student_creation" className="bg-gray-800">👤 Student Creation</option>
            <option value="student_update" className="bg-gray-800">🔄 Student Update</option>
            <option value="bulk_upload" className="bg-gray-800">📊 Bulk Upload</option>
            <option value="reminder_sent" className="bg-gray-800">⏰ Reminder Sent</option>
          </select>
          <select
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Users</option>
            <option value="admin" className="bg-gray-800">👨‍💼 Admin</option>
            <option value="student" className="bg-gray-800">👨‍🎓 Student</option>
          </select>
          <select
            value={filterDateRange}
            onChange={(e) => setFilterDateRange(e.target.value)}
            className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">All Time</option>
            <option value="today" className="bg-gray-800">Today</option>
            <option value="week" className="bg-gray-800">This Week</option>
            <option value="month" className="bg-gray-800">This Month</option>
          </select>
        </motion.div>

        {/* Activity Timeline */}
        <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-gray-600 border-opacity-30">
            <h3 className="text-lg font-semibold text-white">
              Recent Activities ({filteredActivities.length})
            </h3>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            <AnimatePresence>
              {paginatedActivities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start p-4 border-b border-gray-600 border-opacity-20 hover:bg-purple-500 hover:bg-opacity-10 transition-colors duration-200 cursor-pointer"
                  onClick={() => {
                    setSelectedActivity(activity);
                    setShowDetails(true);
                  }}
                >
                  <div className="flex-shrink-0 mr-4">
                    <div className={`text-2xl ${getActivityColor(activity.type)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium mb-1">
                      {getActivityDescription(activity)}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span className="flex items-center">
                        👤 {activity.user?.name || 'System'}
                      </span>
                      <span className="flex items-center">
                        🕒 {formatDateTime(activity.timestamp)}
                      </span>
                      {activity.ip && (
                        <span className="flex items-center">
                          🌐 {activity.ip}
                        </span>
                      )}
                      {activity.userAgent && (
                        <span className="flex items-center">
                          🖥️ {activity.userAgent.slice(0, 30)}...
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <div className="text-gray-400 text-sm">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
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
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredActivities.length)} of {filteredActivities.length} activities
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

        {paginatedActivities.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">📋</div>
            <div className="text-gray-400 text-lg mb-2">
              {searchTerm || filterType !== 'all' || filterUser !== 'all' || filterDateRange !== 'all' 
                ? 'No matching activities found' 
                : 'No activities recorded yet'
              }
            </div>
            <p className="text-gray-500 text-sm">
              {searchTerm || filterType !== 'all' || filterUser !== 'all' || filterDateRange !== 'all'
                ? 'Try adjusting your search or filter settings.'
                : 'Activities will appear here as users interact with the system.'
              }
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Activity Details Modal */}
      {showDetails && selectedActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-black bg-opacity-90 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-white">
                Activity Details
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className={`text-3xl ${getActivityColor(selectedActivity.type)}`}>
                  {getActivityIcon(selectedActivity.type)}
                </div>
                <div>
                  <div className="text-white font-medium text-lg">
                    {getActivityDescription(selectedActivity)}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {formatDateTime(selectedActivity.timestamp)}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                  <div className="text-gray-400 text-sm mb-1">User</div>
                  <div className="text-white font-medium">
                    {selectedActivity.user?.name || 'System'}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {selectedActivity.user?.email || selectedActivity.user?.studentId || 'N/A'}
                  </div>
                </div>
                
                <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                  <div className="text-gray-400 text-sm mb-1">Role</div>
                  <div className="text-white font-medium capitalize">
                    {selectedActivity.user?.role || 'System'}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {selectedActivity.user?.department || 'N/A'}
                  </div>
                </div>
                
                {selectedActivity.ip && (
                  <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                    <div className="text-gray-400 text-sm mb-1">IP Address</div>
                    <div className="text-white font-mono">
                      {selectedActivity.ip}
                    </div>
                  </div>
                )}
                
                {selectedActivity.userAgent && (
                  <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                    <div className="text-gray-400 text-sm mb-1">User Agent</div>
                    <div className="text-white text-sm font-mono break-all">
                      {selectedActivity.userAgent}
                    </div>
                  </div>
                )}
              </div>
              
              {selectedActivity.details && Object.keys(selectedActivity.details).length > 0 && (
                <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                  <div className="text-gray-400 text-sm mb-2">Additional Details</div>
                  <div className="text-white text-sm font-mono whitespace-pre-wrap">
                    {JSON.stringify(selectedActivity.details, null, 2)}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ActivityLog;