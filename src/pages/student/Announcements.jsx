import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { studentService } from '../../services/student';
import Loader from '../../components/Loader';
import { formatDateTime } from '../../utils/date';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await studentService.getAnnouncements();
      setAnnouncements(response.data.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAnnouncement = (announcement) => {
    setSelectedAnnouncement(announcement);
    setShowModal(true);
    
    // Mark as read if unread
    if (!announcement.isRead) {
      markAsRead(announcement.id);
    }
  };

  const markAsRead = async (announcementId) => {
    try {
      await studentService.markAnnouncementAsRead(announcementId);
      setAnnouncements(announcements.map(ann => 
        ann.id === announcementId ? { ...ann, isRead: true } : ann
      ));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-400 bg-red-500 bg-opacity-20';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500 bg-opacity-20';
      case 'low':
        return 'text-green-400 bg-green-500 bg-opacity-20';
      default:
        return 'text-blue-400 bg-blue-500 bg-opacity-20';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return '🔴';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
      default:
        return '🔵';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Fee Payment':
        return '💳';
      case 'Examination':
        return '📝';
      case 'Academic':
        return '📚';
      case 'Event':
        return '🎉';
      case 'Holiday':
        return '🏖️';
      case 'General':
        return '📢';
      default:
        return '📢';
    }
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !announcement.isRead;
    if (filter === 'high') return announcement.priority === 'high';
    return announcement.category === filter;
  });

  if (loading) {
    return <Loader text="Loading announcements..." />;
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
              Announcements
            </h1>
            <p className="text-gray-400">
              {announcements.length} total • {announcements.filter(a => !a.isRead).length} unread
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-400">
              Last updated: {formatDateTime(Date.now())}
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
        >
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-black hover:bg-opacity-30'
            }`}
          >
            All Announcements
            <span className="ml-2 text-xs bg-gray-600 text-white px-2 py-1 rounded-full">
              {announcements.length}
            </span>
          </button>
          
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 ${
              filter === 'unread'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-black hover:bg-opacity-30'
            }`}
          >
            Unread
            <span className="ml-2 text-xs bg-red-500 text-white px-2 py-1 rounded-full">
              {announcements.filter(a => !a.isRead).length}
            </span>
          </button>

          <button
            onClick={() => setFilter('high')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 ${
              filter === 'high'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-black hover:bg-opacity-30'
            }`}
          >
            High Priority
            <span className="ml-2 text-xs bg-red-500 text-white px-2 py-1 rounded-full">
              {announcements.filter(a => a.priority === 'high').length}
            </span>
          </button>

          {['Fee Payment', 'Examination', 'Academic', 'Event', 'Holiday', 'General'].map(category => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                filter === category
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-black hover:bg-opacity-30'
              }`}
            >
              {getCategoryIcon(category)} {category}
              <span className="ml-2 text-xs bg-gray-600 text-white px-2 py-1 rounded-full">
                {announcements.filter(a => a.category === category).length}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Announcements Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filteredAnnouncements.map((announcement, index) => (
              <motion.div
                key={announcement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`bg-black bg-opacity-30 backdrop-blur-lg border rounded-xl p-6 shadow-lg shadow-purple-500/10 cursor-pointer transition-all duration-200 ${
                  announcement.isRead
                    ? 'border-gray-600 border-opacity-30'
                    : 'border-purple-500 border-opacity-50 border-l-4'
                }`}
                onClick={() => openAnnouncement(announcement)}
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">
                      {getCategoryIcon(announcement.category)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(announcement.priority)}`}>
                      {getPriorityIcon(announcement.priority)} {announcement.priority.toUpperCase()}
                    </span>
                  </div>
                  {!announcement.isRead && (
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                  )}
                </div>

                {/* Title and Content */}
                <h3 className="text-white font-semibold mb-3 line-clamp-2">
                  {announcement.title}
                </h3>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                  {announcement.content}
                </p>

                {/* Meta Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Category:</span>
                    <span className="text-white">{announcement.category}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Posted:</span>
                    <span className="text-white">
                      {formatDateTime(announcement.createdAt)}
                    </span>
                  </div>
                  {announcement.expiresAt && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Expires:</span>
                      <span className="text-yellow-400">
                        {formatDateTime(announcement.expiresAt)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {announcement.tags && announcement.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {announcement.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="px-2 py-1 bg-purple-600 bg-opacity-20 text-purple-300 text-xs rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-600 border-opacity-30">
                  <span className="text-gray-400 text-xs">
                    {announcement.isRead ? 'Read' : 'New'}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="text-purple-400 text-sm hover:text-purple-300 transition-colors duration-200"
                  >
                    View Details →
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredAnnouncements.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">📢</div>
            <div className="text-gray-400 text-lg mb-2">
              {filter === 'all' ? 'No announcements found' : `No ${filter} announcements`}
            </div>
            <p className="text-gray-500 text-sm">
              {filter === 'all' ? 'Check back later for new announcements.' : 'Try adjusting your filter settings.'}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Announcement Details Modal */}
      {selectedAnnouncement && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={selectedAnnouncement.title}
          size="lg"
        >
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">
                  {getCategoryIcon(selectedAnnouncement.category)}
                </span>
                <div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedAnnouncement.priority)}`}>
                    {getPriorityIcon(selectedAnnouncement.priority)} {selectedAnnouncement.priority.toUpperCase()} PRIORITY
                  </span>
                  <p className="text-gray-400 text-sm mt-1">
                    {selectedAnnouncement.category} • {formatDateTime(selectedAnnouncement.createdAt)}
                  </p>
                </div>
              </div>
              {!selectedAnnouncement.isRead && (
                <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
              )}
            </div>

            {/* Content */}
            <div className="bg-black bg-opacity-30 rounded-lg p-6 border border-purple-500 border-opacity-30">
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {selectedAnnouncement.content}
              </p>
            </div>

            {/* Tags */}
            {selectedAnnouncement.tags && selectedAnnouncement.tags.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedAnnouncement.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-purple-600 bg-opacity-20 text-purple-300 text-sm rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                <span className="text-gray-400 block mb-1">Posted By</span>
                <span className="text-white">{selectedAnnouncement.postedBy || 'Admin'}</span>
              </div>
              
              {selectedAnnouncement.expiresAt && (
                <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
                  <span className="text-gray-400 block mb-1">Expires On</span>
                  <span className="text-yellow-400">
                    {formatDateTime(selectedAnnouncement.expiresAt)}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedAnnouncement.content);
                  alert('Announcement content copied to clipboard!');
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
              >
                Copy Content
              </button>
              <button
                onClick={() => {
                  const subject = encodeURIComponent(`Regarding: ${selectedAnnouncement.title}`);
                  window.location.href = `mailto:admin@college.edu?subject=${subject}`;
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                Contact Admin
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Announcements;