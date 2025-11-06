import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDate, isOverdue, getDaysUntilDue } from '../../utils/date';

const SendReminders = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterClass, setFilterClass] = useState('all');
  const [reminderType, setReminderType] = useState('overdue');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderSubject, setReminderSubject] = useState('');
  const [sending, setSending] = useState(false);
  const [sentReminders, setSentReminders] = useState([]);
  const [activeTab, setActiveTab] = useState('compose');

  const reminderTemplates = {
    overdue: {
      subject: 'Urgent: Fee Payment Overdue - Action Required',
      message: `Dear Student/Parent,

This is a reminder that your fee payment is overdue. Please make the payment as soon as possible to avoid any late fees or restrictions.

Amount Due: {amount}
Due Date: {due_date}

You can make the payment through our online portal or contact the accounts office for assistance.

Best regards,
Accounts Department`
    },
    upcoming: {
      subject: 'Upcoming Fee Payment Reminder',
      message: `Dear Student/Parent,

This is a friendly reminder that your fee payment is due soon. Please ensure timely payment to avoid any late fees.

Amount Due: {amount}
Due Date: {due_date}

You can make the payment through our online portal.

Best regards,
Accounts Department`
    },
    general: {
      subject: 'Fee Payment Reminder',
      message: `Dear Student/Parent,

This is a reminder to clear your pending fee payments.

Amount Due: {amount}

Please make the payment at your earliest convenience.

Best regards,
Accounts Department`
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchSentReminders();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await adminService.getAllStudents();
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSentReminders = async () => {
    try {
      const response = await adminService.getSentReminders();
      setSentReminders(response.data.reminders);
    } catch (error) {
      console.error('Error fetching sent reminders:', error);
    }
  };

  const getStudentsNeedingReminders = () => {
    return students.filter(student => {
      const totalFees = student.totalFees || 0;
      const paidFees = student.paidFees || 0;
      const pendingAmount = totalFees - paidFees;

      if (pendingAmount <= 0) return false;

      switch (reminderType) {
        case 'overdue':
          return student.hasOverdueFees;
        case 'upcoming':
          return !student.hasOverdueFees && getDaysUntilDue(student.nextDueDate) <= 7;
        case 'all':
          return true;
        default:
          return false;
      }
    });
  };

  const handleSelectAll = () => {
    const studentsToRemind = getStudentsNeedingReminders();
    if (selectedStudents.length === studentsToRemind.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(studentsToRemind.map(s => s.id));
    }
  };

  const handleSelectStudent = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const loadTemplate = (type) => {
    const template = reminderTemplates[type];
    setReminderSubject(template.subject);
    setReminderMessage(template.message);
  };

  const previewMessage = (student) => {
    const totalFees = student.totalFees || 0;
    const paidFees = student.paidFees || 0;
    const pendingAmount = totalFees - paidFees;
    
    return reminderMessage
      .replace('{name}', student.name)
      .replace('{student_id}', student.studentId)
      .replace('{amount}', formatCurrency(pendingAmount))
      .replace('{due_date}', formatDate(student.nextDueDate) || 'N/A')
      .replace('{class}', student.class);
  };

  const sendReminders = async () => {
    if (selectedStudents.length === 0) {
      alert('Please select at least one student');
      return;
    }

    if (!reminderSubject.trim() || !reminderMessage.trim()) {
      alert('Please enter both subject and message');
      return;
    }

    setSending(true);
    try {
      const selectedStudentData = students.filter(s => selectedStudents.includes(s.id));
      const reminderData = {
        students: selectedStudentData.map(student => ({
          id: student.id,
          email: student.email,
          name: student.name,
          subject: reminderSubject,
          message: previewMessage(student)
        })),
        type: reminderType,
        subject: reminderSubject,
        message: reminderMessage
      };

      await adminService.sendReminders(reminderData);
      
      alert(`Reminders sent successfully to ${selectedStudents.length} students!`);
      setSelectedStudents([]);
      setShowComposeModal(false);
      setReminderSubject('');
      setReminderMessage('');
      fetchSentReminders();
    } catch (error) {
      console.error('Error sending reminders:', error);
      alert('Failed to send reminders. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const getStatusForReminder = (student) => {
    if (student.hasOverdueFees) return 'overdue';
    if (getDaysUntilDue(student.nextDueDate) <= 7) return 'upcoming';
    return 'pending';
  };

  const filteredStudents = getStudentsNeedingReminders().filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || getStatusForReminder(student) === filterStatus;
    const matchesClass = filterClass === 'all' || student.class === filterClass;
    
    return matchesSearch && matchesStatus && matchesClass;
  });

  if (loading) {
    return <Loader text="Loading students..." />;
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
              Send Reminders
            </h1>
            <p className="text-gray-400">
              {getStudentsNeedingReminders().length} students need reminders • {selectedStudents.length} selected
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowComposeModal(true)}
            disabled={selectedStudents.length === 0}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
          >
            ✉️ Compose Reminders ({selectedStudents.length})
          </motion.button>
        </div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-2"
        >
          <button
            onClick={() => setActiveTab('compose')}
            className={`flex-1 px-4 py-2 rounded-lg transition-all duration-200 ${
              activeTab === 'compose'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                : 'text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
            }`}
          >
            📧 Compose Reminders
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`flex-1 px-4 py-2 rounded-lg transition-all duration-200 ${
              activeTab === 'sent'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                : 'text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
            }`}
          >
            📤 Sent Reminders ({sentReminders.length})
          </button>
        </motion.div>

        {activeTab === 'compose' && (
          <>
            {/* Filters */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex flex-col md:flex-row gap-4 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
            >
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name, ID, or email..."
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
                <option value="overdue" className="bg-gray-800">🔴 Overdue</option>
                <option value="upcoming" className="bg-gray-800">⏰ Due Soon</option>
                <option value="pending" className="bg-gray-800">⏳ Pending</option>
              </select>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all" className="bg-gray-800">All Classes</option>
                <option value="1st Year" className="bg-gray-800">1st Year</option>
                <option value="2nd Year" className="bg-gray-800">2nd Year</option>
                <option value="3rd Year" className="bg-gray-800">3rd Year</option>
                <option value="4th Year" className="bg-gray-800">4th Year</option>
              </select>
              <select
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value)}
                className="px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="overdue" className="bg-gray-800">Overdue Only</option>
                <option value="upcoming" className="bg-gray-800">Due Soon (7 days)</option>
                <option value="all" className="bg-gray-800">All Pending</option>
              </select>
            </motion.div>

            {/* Students Table */}
            <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b border-gray-600 border-opacity-30">
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedStudents.length === getStudentsNeedingReminders().length && selectedStudents.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500"
                  />
                  <span className="text-white font-medium">
                    Select All ({filteredStudents.length} students)
                  </span>
                </div>
                <div className="text-gray-400 text-sm">
                  {selectedStudents.length} selected
                </div>
              </div>
              
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-black bg-opacity-50 sticky top-0">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Select
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Class
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Pending Amount
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Due Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-600 divide-opacity-30">
                    <AnimatePresence>
                      {filteredStudents.map((student, index) => {
                        const totalFees = student.totalFees || 0;
                        const paidFees = student.paidFees || 0;
                        const pendingAmount = totalFees - paidFees;
                        const status = getStatusForReminder(student);
                        
                        return (
                          <motion.tr
                            key={student.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: index * 0.02 }}
                            className="hover:bg-purple-500 hover:bg-opacity-10 transition-colors duration-200"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={selectedStudents.includes(student.id)}
                                onChange={() => handleSelectStudent(student.id)}
                                className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500"
                              />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-white font-medium">
                                  {student.name}
                                </div>
                                <div className="text-gray-400 text-sm">
                                  ID: {student.studentId}
                                </div>
                                <div className="text-gray-400 text-xs">
                                  {student.email}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-white">
                                {student.class}
                              </div>
                              <div className="text-gray-400 text-sm">
                                {student.department}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <StatusBadge status={status} size="sm" />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-red-400 font-medium">
                                {formatCurrency(pendingAmount)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-white text-sm">
                                {formatDate(student.nextDueDate) || 'N/A'}
                              </div>
                              {student.hasOverdueFees && (
                                <div className="text-red-400 text-xs">
                                  Overdue by {Math.abs(daysUntilDue(student.nextDueDate))} days
                                </div>
                              )}
                              {daysUntilDue(student.nextDueDate) > 0 && daysUntilDue(student.nextDueDate) <= 7 && (
                                <div className="text-yellow-400 text-xs">
                                  Due in {daysUntilDue(student.nextDueDate)} days
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex space-x-2">
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => {
                                    setSelectedStudents([student.id]);
                                    setShowComposeModal(true);
                                  }}
                                  className="text-purple-400 hover:text-purple-300 transition-colors duration-200"
                                  title="Send Individual Reminder"
                                >
                                  ✉️
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => {
                                    window.location.href = `mailto:${student.email}?subject=Fee Payment Reminder&body=Dear ${student.name},%0A%0AYou have pending fees of ${formatCurrency(pendingAmount)}. Please make the payment at your earliest convenience.%0A%0AThank you.`;
                                  }}
                                  className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                                  title="Send Email"
                                >
                                  📧
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => setShowPreviewModal(true)}
                                  className="text-green-400 hover:text-green-300 transition-colors duration-200"
                                  title="Preview Message"
                                >
                                  👁️
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              
              {filteredStudents.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📧</div>
                  <div className="text-gray-400 text-lg mb-2">
                    {searchTerm || filterStatus !== 'all' || filterClass !== 'all' 
                      ? 'No matching students found' 
                      : 'No students need reminders at this time'
                    }
                  </div>
                  <p className="text-gray-500 text-sm">
                    {searchTerm || filterStatus !== 'all' || filterClass !== 'all' 
                      ? 'Try adjusting your search or filter settings.' 
                      : 'Great job! All students are up to date with their payments.'
                    }
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'sent' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-4">Sent Reminders History</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {sentReminders.map((reminder, index) => (
                <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4 border border-gray-600 border-opacity-30">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="text-white font-medium">{reminder.subject}</div>
                      <div className="text-gray-400 text-sm">{reminder.type} reminder</div>
                    </div>
                    <div className="text-right">
                      <div className="text-gray-400 text-sm">
                        {new Date(reminder.sentAt).toLocaleDateString()}
                      </div>
                      <div className="text-gray-400 text-xs">
                        {reminder.recipients.length} recipients
                      </div>
                    </div>
                  </div>
                  <div className="text-gray-300 text-sm mb-3">
                    {reminder.message.substring(0, 100)}...
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-gray-400 text-xs">
                      Sent by: {reminder.sentBy}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setReminderSubject(reminder.subject);
                          setReminderMessage(reminder.message);
                          setReminderType(reminder.type);
                          setActiveTab('compose');
                        }}
                        className="text-purple-400 hover:text-purple-300 text-sm transition-colors duration-200"
                      >
                        📝 Reuse
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(reminder.message);
                          alert('Message copied to clipboard!');
                        }}
                        className="text-blue-400 hover:text-blue-300 text-sm transition-colors duration-200"
                      >
                        📋 Copy
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {sentReminders.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📤</div>
                  <div className="text-gray-400 text-lg mb-2">No sent reminders yet</div>
                  <p className="text-gray-500 text-sm">
                    Your reminder history will appear here once you start sending reminders.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Compose Modal */}
      <Modal
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
        title="Compose Reminder Message"
        size="lg"
      >
        <div className="space-y-6">
          {/* Template Selection */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Use Template
            </label>
            <div className="flex space-x-2 mb-4">
              <button
                onClick={() => loadTemplate('overdue')}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors duration-200"
              >
                🔴 Overdue
              </button>
              <button
                onClick={() => loadTemplate('upcoming')}
                className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors duration-200"
              >
                ⏰ Upcoming
              </button>
              <button
                onClick={() => loadTemplate('general')}
                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors duration-200"
              >
                📋 General
              </button>
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Subject *
            </label>
            <input
              type="text"
              value={reminderSubject}
              onChange={(e) => setReminderSubject(e.target.value)}
              placeholder="Enter reminder subject..."
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Message *
            </label>
            <textarea
              value={reminderMessage}
              onChange={(e) => setReminderMessage(e.target.value)}
              placeholder="Enter your reminder message..."
              rows={8}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
            <div className="text-gray-400 text-xs mt-2">
              Use placeholders: {'{name}'}, {'{student_id}'}, {'{amount}'}, {'{due_date}'}, {'{class}'}
            </div>
          </div>

          {/* Recipients Summary */}
          <div className="bg-black bg-opacity-30 rounded-lg p-4 border border-gray-600 border-opacity-30">
            <div className="text-white font-medium mb-2">
              Recipients ({selectedStudents.length} students)
            </div>
            <div className="text-gray-400 text-sm max-h-32 overflow-y-auto">
              {selectedStudents.map(studentId => {
                const student = students.find(s => s.id === studentId);
                if (!student) return null;
                const pendingAmount = (student.totalFees || 0) - (student.paidFees || 0);
                return (
                  <div key={studentId} className="flex justify-between items-center py-1">
                    <span>{student.name} ({student.studentId})</span>
                    <span className="text-red-400">{formatCurrency(pendingAmount)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
            <button
              onClick={() => setShowComposeModal(false)}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={() => setShowPreviewModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Preview
            </button>
            <button
              onClick={sendReminders}
              disabled={sending || !reminderSubject.trim() || !reminderMessage.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {sending ? 'Sending...' : 'Send Reminders'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title="Preview Reminder Message"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <div className="text-gray-400 text-sm mb-1">Subject</div>
            <div className="text-white font-medium">{reminderSubject}</div>
          </div>
          
          <div>
            <div className="text-gray-400 text-sm mb-1">Sample Message</div>
            <div className="bg-black bg-opacity-50 rounded-lg p-4 text-white whitespace-pre-wrap border border-gray-600 border-opacity-30">
              {previewMessage(students.find(s => selectedStudents.includes(s.id)) || students[0])}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 border-opacity-30">
            <button
              onClick={() => setShowPreviewModal(false)}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              Close
            </button>
            <button
              onClick={sendReminders}
              disabled={sending}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {sending ? 'Sending...' : 'Send Reminders'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SendReminders;