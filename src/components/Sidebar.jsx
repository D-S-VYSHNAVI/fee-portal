import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onToggle }) => {
 const { user, role } = useAuth();
  
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const studentMenu = [
    { icon: '📊', label: 'Dashboard', path: '/student/dashboard' },
    { icon: '📋', label: 'Fee Structure', path: '/student/fee-structure' },
    { icon: '💳', label: 'Pay Fee', path: '/student/pay-fee' },
    { icon: '📜', label: 'Transactions', path: '/student/transactions' },
    { icon: '👤', label: 'Profile', path: '/student/profile' },
    { icon: '🔔', label: 'Notifications', path: '/student/notifications' },
    { icon: '🎧', label: 'Support', path: '/student/support' },
    { icon: '📢', label: 'Announcements', path: '/student/announcements' },
  ];

  const adminMenu = [
  { icon: '📊', label: 'Dashboard', path: '/admin/dashboard' },
  { icon: '💰', label: 'Manage Fees', path: '/admin/manage-fees' },
  { icon: '💳', label: 'All Payments', path: '/admin/payments' },
  { icon: '👥', label: 'Student Status', path: '/admin/student-status' },
  { icon: '📈', label: 'Reports', path: '/admin/reports' },
  { icon: '🔔', label: 'Send Reminders', path: '/admin/reminders' }, // ✅ fixed
  { icon: '👨‍🎓', label: 'Student Mgmt', path: '/admin/students' }, // ✅ fixed
  { icon: '📤', label: 'Bulk Upload', path: '/admin/bulk-upload' },
  { icon: '📝', label: 'Activity Log', path: '/admin/activity-log' },
];
const menuItems = role === 'admin' ? adminMenu : studentMenu;


  const isActive = (path) => location.pathname === path;

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className={`fixed left-0 top-0 h-screen bg-black bg-opacity-30 backdrop-blur-lg border-r border-purple-500 border-opacity-30 transition-all duration-300 z-40 ${
        isOpen ? 'w-64' : 'w-16'
      }`}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-6 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs hover:bg-purple-700 transition-colors duration-200 z-10"
      >
        {isOpen ? '‹' : '›'}
      </button>

      {/* User Info */}
      {isOpen && user && (
        <div className="p-4 border-b border-purple-500 border-opacity-30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {getInitials(user?.name)}
              </span>
            </div>
            <div>
              <p className="font-medium text-sm">{user.name}</p>
            <p className="text-xs text-gray-400 capitalize">{role}</p>

            </div>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-2 px-2">
          {menuItems.map((item, index) => (
            <li key={item.path}>
              <Link
                to={item.path}
                onMouseEnter={() => setHoveredItem(index)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-purple-600 hover:bg-opacity-20'
                }`}
              >
                <span className="text-lg">
                  {item.icon}
                </span>
                
                <AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Tooltip for collapsed state */}
                {!isOpen && (
                  <AnimatePresence>
                    {hoveredItem === index && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="absolute left-16 bg-black bg-opacity-90 backdrop-blur-sm text-white px-2 py-1 rounded text-xs whitespace-nowrap z-50"
                      >
                        {item.label}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-purple-500 border-opacity-30">
        {isOpen && (
          <div className="text-center">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span className="text-white font-bold text-sm">FP</span>
            </div>
            <p className="text-xs text-gray-400">FeePortal v1.0</p>
          </div>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;