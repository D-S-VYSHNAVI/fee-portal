import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import { formatCurrency, formatCurrencyShort } from '../../utils/currency';
import { formatDate } from '../../utils/date';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState('revenue');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [reportData, setReportData] = useState({
    revenue: [],
    payments: [],
    overdue: [],
    category: [],
    class: [],
    monthly: [],
    summary: {}
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await adminService.getReports();
      setReportData(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (format) => {
    const data = reportData[selectedReport];
    const reportName = selectedReport.charAt(0).toUpperCase() + selectedReport.slice(1);
    
    if (format === 'csv') {
      const csvContent = convertToCSV(data);
      downloadFile(csvContent, `${reportName}_Report.csv`, 'text/csv');
    } else if (format === 'pdf') {
      // For PDF, we'll create a simple HTML table and print it
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>${reportName} Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .header { text-align: center; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${reportName} Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
            </div>
            ${convertToHTMLTable(data)}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [headers, ...rows].join('\n');
  };

  const convertToHTMLTable = (data) => {
    if (!data || data.length === 0) return '<p>No data available</p>';
    
    const headers = Object.keys(data[0]);
    return `
      <table>
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${data.map(row => 
            `<tr>${headers.map(h => `<td>${row[h]}</td>`).join('')}</tr>`
          ).join('')}
        </tbody>
      </table>
    `;
  };

  const downloadFile = (content, filename, contentType) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <Loader text="Loading reports..." />;
  }

  const chartColors = ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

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
              Reports & Analytics
            </h1>
            <p className="text-gray-400">
              Comprehensive fee payment analysis and insights
            </p>
          </div>
          <div className="flex space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => exportReport('csv')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              📊 Export CSV
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => exportReport('pdf')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              📄 Export PDF
            </motion.button>
          </div>
        </div>

        {/* Report Type Selector */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
        >
          {[
            { key: 'revenue', label: 'Revenue Trend', icon: '📈' },
            { key: 'payments', label: 'Payment Analysis', icon: '💳' },
            { key: 'overdue', label: 'Overdue Analysis', icon: '⏰' },
            { key: 'category', label: 'Fee Category', icon: '📋' },
            { key: 'class', label: 'Class-wise', icon: '🏫' },
            { key: 'monthly', label: 'Monthly Summary', icon: '📅' }
          ].map((report) => (
            <motion.button
              key={report.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedReport(report.key)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                selectedReport === report.key
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                  : 'bg-black bg-opacity-50 text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
              }`}
            >
              <span className="mr-2">{report.icon}</span>
              {report.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Date Range Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-4 mb-6 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
        >
          <div className="flex-1">
            <label className="block text-gray-400 text-sm mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div className="flex-1">
            <label className="block text-gray-400 text-sm mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="w-full px-4 py-2 bg-black bg-opacity-50 border border-purple-500 border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => fetchReports()}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              Apply Filter
            </motion.button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-green-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-green-400 text-2xl">💰</div>
              <div className="text-green-400 text-sm">This Month</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {formatCurrencyShort(reportData.summary?.totalRevenue || 0)}
            </div>
            <div className="text-gray-400 text-sm">Total Revenue</div>
            <div className="text-green-400 text-xs mt-1">
              +{reportData.summary?.revenueGrowth || 0}% from last month
            </div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-blue-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-blue-400 text-2xl">💳</div>
              <div className="text-blue-400 text-sm">Total</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {reportData.summary?.totalPayments || 0}
            </div>
            <div className="text-gray-400 text-sm">Payments</div>
            <div className="text-blue-400 text-xs mt-1">
              {reportData.summary?.paymentSuccessRate || 0}% success rate
            </div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-red-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-red-400 text-2xl">⏰</div>
              <div className="text-red-400 text-sm">Overdue</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {formatCurrencyShort(reportData.summary?.overdueAmount || 0)}
            </div>
            <div className="text-gray-400 text-sm">Pending Amount</div>
            <div className="text-red-400 text-xs mt-1">
              {reportData.summary?.overdueCount || 0} students
            </div>
          </div>
          
          <div className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-purple-400 text-2xl">👥</div>
              <div className="text-purple-400 text-sm">Active</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {reportData.summary?.activeStudents || 0}
            </div>
            <div className="text-gray-400 text-sm">Students</div>
            <div className="text-purple-400 text-xs mt-1">
              {reportData.summary?.averagePayment || 0} avg payment
            </div>
          </div>
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Line Chart - Revenue Trend */}
          {selectedReport === 'revenue' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Revenue Trend</h3>
                <div className="h-80">
                  <Line
                    data={reportData.revenue}
                    dataKey="amount"
                    stroke="#8B5CF6"
                    strokeWidth={3}
                    dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#8B5CF6', strokeWidth: 2 }}
                  />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Monthly Revenue Summary</h3>
                <div className="h-80">
                  <Bar
                    data={reportData.monthly}
                    dataKey="revenue"
                    fill="#8B5CF6"
                    radius={[4, 4, 0, 0]}
                  />
                </div>
              </motion.div>
            </>
          )}

          {/* Payment Analysis */}
          {selectedReport === 'payments' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Payment Methods</h3>
                <div className="h-80">
                  <Pie
                    data={reportData.payments}
                    dataKey="count"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    fill="#8884d8"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {reportData.payments.map((entry, index) => (
                      <div key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Payment Success Rate</h3>
                <div className="space-y-4">
                  {reportData.payments.map((payment, index) => (
                    <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white">{payment.name}</span>
                        <span className="text-green-400 font-bold">{payment.successRate}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full"
                          style={{ width: `${payment.successRate}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>{payment.count} transactions</span>
                        <span>{formatCurrency(payment.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}

          {/* Overdue Analysis */}
          {selectedReport === 'overdue' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Overdue by Days</h3>
                <div className="h-80">
                  <Bar
                    data={reportData.overdue}
                    dataKey="count"
                    fill="#EF4444"
                    radius={[4, 4, 0, 0]}
                  />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Overdue Summary</h3>
                <div className="space-y-4">
                  {reportData.overdue.map((overdue, index) => (
                    <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white">{overdue.range}</span>
                        <span className="text-red-400 font-bold">{overdue.count}</span>
                      </div>
                      <div className="text-gray-400 text-sm">
                        {formatCurrency(overdue.amount)} total overdue
                      </div>
                      <div className="text-gray-400 text-xs mt-1">
                        {overdue.students} students affected
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}

          {/* Fee Category Analysis */}
          {selectedReport === 'category' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Fee Category Distribution</h3>
                <div className="h-80">
                  <Doughnut
                    data={reportData.category}
                    dataKey="amount"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {reportData.category.map((entry, index) => (
                      <div key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Doughnut>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Category Performance</h3>
                <div className="space-y-4">
                  {reportData.category.map((category, index) => (
                    <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white">{category.name}</span>
                        <span className="text-purple-400 font-bold">{formatCurrency(category.amount)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>{category.count} payments</span>
                        <span>{category.percentage}% of total</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                          style={{ width: `${category.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}

          {/* Class-wise Analysis */}
          {selectedReport === 'class' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Class-wise Revenue</h3>
                <div className="h-80">
                  <Bar
                    data={reportData.class}
                    dataKey="revenue"
                    fill="#06B6D4"
                    radius={[4, 4, 0, 0]}
                  />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Class Performance</h3>
                <div className="space-y-4">
                  {reportData.class.map((classData, index) => (
                    <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white">{classData.name}</span>
                        <span className="text-cyan-400 font-bold">{formatCurrency(classData.revenue)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>{classData.students} students</span>
                        <span>{classData.paymentRate}% payment rate</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-cyan-500 to-cyan-400 h-2 rounded-full"
                          style={{ width: `${classData.paymentRate}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}

          {/* Monthly Summary */}
          {selectedReport === 'monthly' && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Monthly Comparison</h3>
                <div className="h-80">
                  <Line
                    data={reportData.monthly}
                    dataKey="revenue"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
                  />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-4">Monthly Details</h3>
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {reportData.monthly.map((month, index) => (
                    <div key={index} className="bg-black bg-opacity-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white">{month.month}</span>
                        <span className="text-green-400 font-bold">{formatCurrency(month.revenue)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>{month.payments} payments</span>
                        <span className={`${month.growth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {month.growth >= 0 ? '+' : ''}{month.growth}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full"
                          style={{ width: `${Math.min(100, (month.revenue / Math.max(...reportData.monthly.map(m => m.revenue))) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </div>

        {/* Data Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
        >
          <h3 className="text-xl font-bold text-white mb-4">
            {selectedReport.charAt(0).toUpperCase() + selectedReport.slice(1)} Data
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black bg-opacity-50">
                <tr>
                  {reportData[selectedReport].length > 0 && 
                    Object.keys(reportData[selectedReport][0]).map((key, index) => (
                      <th key={index} className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </th>
                    ))
                  }
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600 divide-opacity-30">
                {reportData[selectedReport].map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-purple-500 hover:bg-opacity-10 transition-colors duration-200">
                    {Object.values(row).map((value, colIndex) => (
                      <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-white text-sm">
                        {typeof value === 'number' && value > 1000 
                          ? formatCurrency(value)
                          : typeof value === 'number' && value < 1
                          ? `${(value * 100).toFixed(1)}%`
                          : value
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reportData[selectedReport].length === 0 && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📊</div>
              <div className="text-gray-400">No data available for this report</div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Reports;