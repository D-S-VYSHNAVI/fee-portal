import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/admin';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/date';

const BulkUpload = () => {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [previewData, setPreviewData] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [uploadResults, setUploadResults] = useState({
    success: 0,
    failed: 0,
    errors: []
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadType, setUploadType] = useState('students'); // 'students' or 'fees'
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadStatus('File selected: ' + file.name);
      setUploadProgress(0);
      setShowResults(false);
      setPreviewData([]);
      setShowPreview(false);
    }
  };

  const handleFileDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      setSelectedFile(file);
      setUploadStatus('File selected: ' + file.name);
      setUploadProgress(0);
      setShowResults(false);
      setPreviewData([]);
      setShowPreview(false);
    } else {
      setUploadStatus('Please select a valid CSV file');
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });
        data.push(row);
      }
    }
    
    return data;
  };

  const validateStudentData = (data) => {
    const errors = [];
    const requiredFields = ['name', 'email', 'phone', 'studentId', 'class', 'department'];
    
    data.forEach((row, index) => {
      const rowErrors = [];
      
      requiredFields.forEach(field => {
        if (!row[field] || !row[field].trim()) {
          rowErrors.push(`${field} is required`);
        }
      });
      
      // Validate email format
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        rowErrors.push('Invalid email format');
      }
      
      // Validate phone number (basic validation)
      if (row.phone && !/^[\d\s\-\+()]{10,15}$/.test(row.phone)) {
        rowErrors.push('Invalid phone number format');
      }
      
      if (rowErrors.length > 0) {
        errors.push({
          row: index + 2, // +2 because we skip header and 1-index
          errors: rowErrors,
          data: row
        });
      }
    });
    
    return errors;
  };

  const validateFeeData = (data) => {
    const errors = [];
    const requiredFields = ['studentId', 'feeType', 'amount', 'dueDate'];
    
    data.forEach((row, index) => {
      const rowErrors = [];
      
      requiredFields.forEach(field => {
        if (!row[field] || !row[field].trim()) {
          rowErrors.push(`${field} is required`);
        }
      });
      
      // Validate amount is a number
      if (row.amount && isNaN(parseFloat(row.amount))) {
        rowErrors.push('Amount must be a valid number');
      }
      
      // Validate date format (basic validation)
      if (row.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(row.dueDate)) {
        rowErrors.push('Due date must be in YYYY-MM-DD format');
      }
      
      if (rowErrors.length > 0) {
        errors.push({
          row: index + 2,
          errors: rowErrors,
          data: row
        });
      }
    });
    
    return errors;
  };

  const handlePreview = async () => {
    if (!selectedFile) {
      setUploadStatus('Please select a CSV file first');
      return;
    }

    setLoading(true);
    setUploadStatus('Reading file...');
    
    try {
      const text = await selectedFile.text();
      const data = parseCSV(text);
      
      if (data.length === 0) {
        setUploadStatus('No valid data found in CSV file');
        setLoading(false);
        return;
      }
      
      setUploadStatus(`Found ${data.length} records`);
      setPreviewData(data);
      
      // Validate data
      const validationErrors = uploadType === 'students' 
        ? validateStudentData(data)
        : validateFeeData(data);
      
      if (validationErrors.length > 0) {
        setUploadResults({
          success: data.length - validationErrors.length,
          failed: validationErrors.length,
          errors: validationErrors
        });
        setShowResults(true);
      }
      
      setShowPreview(true);
    } catch (error) {
      setUploadStatus('Error reading file: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || previewData.length === 0) {
      setUploadStatus('No data to upload');
      return;
    }

    setLoading(true);
    setUploadStatus('Uploading data...');
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          return newProgress > 90 ? 90 : newProgress;
        });
      }, 500);

      let response;
      if (uploadType === 'students') {
        response = await adminService.bulkUploadStudents(previewData);
      } else {
        response = await adminService.bulkUploadFees(previewData);
      }

      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setUploadResults({
        success: response.data.successCount,
        failed: response.data.errorCount,
        errors: response.data.errors || []
      });
      
      setUploadStatus(`Upload completed: ${response.data.successCount} successful, ${response.data.errorCount} failed`);
      setShowResults(true);
      
    } catch (error) {
      setUploadStatus('Upload failed: ' + error.message);
      setUploadResults({
        success: 0,
        failed: previewData.length,
        errors: [{ row: 0, errors: [error.message], data: {} }]
      });
      setShowResults(true);
    } finally {
      setLoading(false);
      setUploadProgress(100);
    }
  };

  const downloadSampleCSV = () => {
    let sampleData;
    let filename;
    
    if (uploadType === 'students') {
      sampleData = `name,email,phone,studentId,class,department,address,guardianName,guardianPhone,admissionDate,status
"John Doe","john.doe@student.com","9876543210","STU001","1st Year","Computer Science","123 Main St","Jane Doe","9123456789","2024-01-15","active"
"Jane Smith","jane.smith@student.com","9876543211","STU002","2nd Year","Electronics","456 Oak Ave","Bob Smith","9123456780","2024-01-16","active"`;
      filename = 'students_sample.csv';
    } else {
      sampleData = `studentId,feeType,amount,dueDate,description,category
"STU001","Tuition Fee",50000,"2024-02-15","Annual tuition fee","Academic"
"STU002","Examination Fee",2000,"2024-02-20","Semester examination fee","Academic"
"STU001","Library Fee",1000,"2024-02-10","Annual library fee","Academic"`;
      filename = 'fees_sample.csv';
    }

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading && !showPreview) {
    return <Loader text={uploadStatus || 'Processing...'} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Bulk Upload
          </h1>
          <p className="text-gray-400">
            Upload multiple students or fee records at once using CSV files
          </p>
        </div>

        {/* Upload Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-8 bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-4"
        >
          <div className="flex space-x-4">
            <button
              onClick={() => setUploadType('students')}
              className={`px-6 py-3 rounded-lg transition-all duration-200 ${
                uploadType === 'students'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-black bg-opacity-50 text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
              }`}
            >
              👥 Upload Students
            </button>
            <button
              onClick={() => setUploadType('fees')}
              className={`px-6 py-3 rounded-lg transition-all duration-200 ${
                uploadType === 'fees'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-black bg-opacity-50 text-gray-400 hover:text-white hover:bg-purple-600 hover:bg-opacity-50'
              }`}
            >
              💰 Upload Fees
            </button>
          </div>
        </motion.div>

        {/* File Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border-2 border-dashed border-purple-500 border-opacity-50 rounded-xl p-8 text-center mb-6"
          onDrop={handleFileDrop}
          onDragOver={handleDragOver}
        >
          <div className="mb-4">
            <div className="text-6xl text-purple-400 mb-4">📁</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              {uploadType === 'students' ? 'Upload Students CSV' : 'Upload Fees CSV'}
            </h3>
            <p className="text-gray-400 mb-4">
              Drag and drop your CSV file here, or click to browse
            </p>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => fileInputRef.current?.click()}
              className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
            >
              Choose CSV File
            </motion.button>
            
            {selectedFile && (
              <div className="text-sm text-gray-400">
                Selected: {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
              </div>
            )}
            
            <div className="text-xs text-gray-500">
              Maximum file size: 10MB
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-between items-center mb-6"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={downloadSampleCSV}
            className="px-6 py-3 bg-black bg-opacity-50 text-purple-400 border border-purple-500 border-opacity-30 rounded-lg hover:bg-purple-500 hover:bg-opacity-20 transition-all duration-200"
          >
            📄 Download Sample CSV
          </motion.button>
          
          <div className="flex space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePreview}
              disabled={!selectedFile}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
            >
              👁️ Preview Data
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleUpload}
              disabled={!selectedFile || previewData.length === 0}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
            >
              📤 Upload Data
            </motion.button>
          </div>
        </motion.div>

        {/* Upload Progress */}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 mb-6"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-white font-medium">Uploading...</span>
              <span className="text-purple-400">{Math.round(uploadProgress)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
              />
            </div>
            <div className="text-gray-400 text-sm mt-2">{uploadStatus}</div>
          </motion.div>
        )}

        {/* Data Preview */}
        {showPreview && previewData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 mb-6"
          >
            <h3 className="text-xl font-semibold text-white mb-4">
              Preview ({previewData.length} records)
            </h3>
            
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-black bg-opacity-50 sticky top-0">
                  <tr>
                    {Object.keys(previewData[0]).map(header => (
                      <th key={header} className="px-4 py-3 text-left text-gray-300 font-medium border-b border-gray-600 border-opacity-30">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.slice(0, 10).map((row, index) => (
                    <tr key={index} className="border-b border-gray-600 border-opacity-20 hover:bg-purple-500 hover:bg-opacity-10">
                      {Object.values(row).map((value, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-3 text-gray-300">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {previewData.length > 10 && (
                <div className="text-center py-4 text-gray-400">
                  Showing first 10 of {previewData.length} records
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Upload Results */}
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Upload Results</h3>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-green-500 bg-opacity-20 border border-green-500 border-opacity-30 rounded-lg p-4">
                <div className="text-green-400 text-2xl mb-2">✅</div>
                <div className="text-2xl font-bold text-white">{uploadResults.success}</div>
                <div className="text-green-400 text-sm">Successfully uploaded</div>
              </div>
              
              <div className="bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 rounded-lg p-4">
                <div className="text-red-400 text-2xl mb-2">❌</div>
                <div className="text-2xl font-bold text-white">{uploadResults.failed}</div>
                <div className="text-red-400 text-sm">Failed to upload</div>
              </div>
            </div>
            
            {uploadResults.errors.length > 0 && (
              <div>
                <h4 className="text-white font-medium mb-3">Errors:</h4>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {uploadResults.errors.map((error, index) => (
                    <div key={index} className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 rounded p-3">
                      <div className="text-red-400 text-sm mb-1">
                        Row {error.row}: {error.errors.join(', ')}
                      </div>
                      <div className="text-gray-400 text-xs">
                        Data: {JSON.stringify(error.data).slice(0, 100)}...
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-6 pt-4 border-t border-gray-600 border-opacity-30">
              <div className="flex justify-between items-center">
                <div className="text-gray-400 text-sm">
                  {uploadResults.success + uploadResults.failed} total records processed
                </div>
                <button
                  onClick={() => {
                    setShowResults(false);
                    setSelectedFile(null);
                    setPreviewData([]);
                    setShowPreview(false);
                    setUploadProgress(0);
                    setUploadStatus('');
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200"
                >
                  Upload More Data
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Upload Guidelines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-black bg-opacity-30 backdrop-blur-lg border border-purple-500 border-opacity-30 rounded-xl p-6 mt-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Upload Guidelines</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-purple-400 font-medium mb-2">
                {uploadType === 'students' ? 'Student CSV Format' : 'Fee CSV Format'}
              </h4>
              <ul className="text-gray-400 text-sm space-y-1">
                {uploadType === 'students' ? (
                  <>
                    <li>• First row must contain headers</li>
                    <li>• Required fields: name, email, phone, studentId, class, department</li>
                    <li>• Optional fields: address, guardianName, guardianPhone, admissionDate, status</li>
                    <li>• Email must be in valid format</li>
                    <li>• Phone should be 10-15 digits</li>
                    <li>• Class: "1st Year", "2nd Year", etc.</li>
                    <li>• Status: "active", "inactive", "suspended"</li>
                  </>
                ) : (
                  <>
                    <li>• First row must contain headers</li>
                    <li>• Required fields: studentId, feeType, amount, dueDate</li>
                    <li>• Optional fields: description, category</li>
                    <li>• Amount must be a valid number</li>
                    <li>• Due date format: YYYY-MM-DD</li>
                    <li>• Student ID must exist in system</li>
                    <li>• Fee type should be descriptive</li>
                  </>
                )}
              </ul>
            </div>
            
            <div>
              <h4 className="text-purple-400 font-medium mb-2">Tips</h4>
              <ul className="text-gray-400 text-sm space-y-1">
                <li>• Always preview data before uploading</li>
                <li>• Download and use the sample CSV format</li>
                <li>• Check for duplicate records before upload</li>
                <li>• Maximum 1000 records per upload</li>
                <li>• Review error messages carefully</li>
                <li>• Keep a backup of your original data</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default BulkUpload;