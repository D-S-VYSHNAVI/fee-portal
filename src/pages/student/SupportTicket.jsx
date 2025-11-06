import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { studentService } from '../../services/student';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatDateTime } from '../../utils/date';

const SupportTicket = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: '',
    priority: 'medium',
    description: ''
  });
  const [filter, setFilter] = useState('all');

  const categories = ['Payment Issues', 'Technical Support', 'Fee Structure', 'Receipt Issues', 'Account Issues', 'Other'];
  const priorities = ['low', 'medium', 'high'];

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await studentService.getSupportTickets();
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async (e) => {
    e.preventDefault();
    
    if (!newTicket.subject || !newTicket.category || !newTicket.description) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const response = await studentService.createSupportTicket(newTicket);
      setTickets([response.data.ticket, ...tickets]);
      setShowNewTicketModal(false);
      setNewTicket({
        subject: '',
        category: '',
        priority: 'medium',
        description: ''
      });
    } catch (error) {
      console.error('Error creating ticket:', error);
      alert('Failed to create ticket. Please try again.');
    }
  };

  const openTicketDetails = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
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
        return 'text-gray-400 bg-gray-500 bg-opacity-20';
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    if (filter === 'all') return true;
    return ticket.status === filter;
  });

  if (loading) {
    return <Loader text="Loading support tickets..." />;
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
              Support Tickets
            </h1>
            <p className="text-gray-400">
              {tickets.length} total tickets • {tickets.filter(t => t.status === 'open').length} open
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNewTicketModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
          >
            Create New Ticket
          </motion.button>
        </div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex space-x-2 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-2"
        >
          {['all', 'open', 'in-progress', 'resolved', 'closed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                filter === status
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-black hover:bg-opacity-30'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
              <span className="ml-2 text-xs bg-gray-600 text-white px-2 py-1 rounded-full">
                {tickets.filter(t => status === 'all' || t.status === status).length}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Tickets Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filteredTickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 shadow-lg shadow-purple-500/10"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <StatusBadge status={ticket.status} size="sm" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-gray-400 text-xs">
                    #{ticket.id}
                  </span>
                </div>

                <h3 className="text-white font-semibold mb-2 line-clamp-2">
                  {ticket.subject}
                </h3>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                  {ticket.description}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Category:</span>
                    <span className="text-white">{ticket.category}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Created:</span>
                    <span className="text-white">
                      {formatDateTime(ticket.createdAt)}
                    </span>
                  </div>
                  {ticket.lastUpdated && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Updated:</span>
                      <span className="text-white">
                        {formatDateTime(ticket.lastUpdated)}
                      </span>
                    </div>
                  )}
                </div>

                {ticket.replies && ticket.replies.length > 0 && (
                  <div className="mb-4 p-3 bg-black bg-opacity-20 rounded-lg border border-gray-600 border-opacity-30">
                    <p className="text-gray-400 text-xs mb-1">
                      Latest Reply:
                    </p>
                    <p className="text-white text-sm line-clamp-2">
                      {ticket.replies[ticket.replies.length - 1].message}
                    </p>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openTicketDetails(ticket)}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
                >
                  View Details
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredTickets.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">🎫</div>
            <div className="text-gray-400 text-lg mb-2">
              {filter === 'all' ? 'No tickets found' : `No ${filter} tickets`}
            </div>
            <p className="text-gray-500 text-sm">
              {filter === 'all' ? 'Create your first support ticket to get started.' : 'Try adjusting your filter settings.'}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* New Ticket Modal */}
      <Modal
        isOpen={showNewTicketModal}
        onClose={() => setShowNewTicketModal(false)}
        title="Create New Support Ticket"
      >
        <form onSubmit={createTicket} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Subject *
            </label>
            <input
              type="text"
              value={newTicket.subject}
              onChange={(e) => setNewTicket({...newTicket, subject: e.target.value})}
              required
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Brief description of your issue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Category *
            </label>
            <select
              value={newTicket.category}
              onChange={(e) => setNewTicket({...newTicket, category: e.target.value})}
              required
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="" className="bg-gray-800">Select a category</option>
              {categories.map(category => (
                <option key={category} value={category} className="bg-gray-800">
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Priority
            </label>
            <select
              value={newTicket.priority}
              onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {priorities.map(priority => (
                <option key={priority} value={priority} className="bg-gray-800 capitalize">
                  {priority} Priority
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={newTicket.description}
              onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
              required
              rows={4}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              placeholder="Please provide detailed information about your issue..."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowNewTicketModal(false)}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              Create Ticket
            </button>
          </div>
        </form>
      </Modal>

      {/* Ticket Details Modal */}
      <Modal
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        title={`Ticket #${selectedTicket?.id} - ${selectedTicket?.subject}`}
        size="lg"
      >
        {selectedTicket && (
          <div className="space-y-6">
            <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-purple-500 border-opacity-30">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                  <StatusBadge status={selectedTicket.status} />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedTicket.priority)}`}>
                    {selectedTicket.priority.toUpperCase()} PRIORITY
                  </span>
                </div>
                <span className="text-gray-400 text-sm">
                  {selectedTicket.category}
                </span>
              </div>
              
              <p className="text-gray-300 mb-4">
                {selectedTicket.description}
              </p>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Created:</span>
                  <span className="text-white ml-2">
                    {formatDateTime(selectedTicket.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Last Updated:</span>
                  <span className="text-white ml-2">
                    {formatDateTime(selectedTicket.lastUpdated || selectedTicket.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {selectedTicket.replies && selectedTicket.replies.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  Replies ({selectedTicket.replies.length})
                </h3>
                
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedTicket.replies.map((reply, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        reply.isAdmin
                          ? 'bg-blue-500 bg-opacity-20 border-blue-500 border-opacity-30'
                          : 'bg-black bg-opacity-30 border-gray-600 border-opacity-30'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-white font-medium">
                          {reply.isAdmin ? 'Admin' : 'You'}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {formatDateTime(reply.timestamp)}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm">
                        {reply.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTicket.status === 'open' && (
              <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-purple-500 border-opacity-30">
                <h4 className="text-white font-medium mb-2">Add Reply</h4>
                <textarea
                  placeholder="Type your reply here..."
                  rows={3}
                  className="w-full px-3 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm"
                />
                <div className="flex justify-end mt-3">
                  <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 text-sm">
                    Send Reply
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SupportTicket;