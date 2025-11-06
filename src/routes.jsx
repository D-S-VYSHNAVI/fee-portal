import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Student Pages
import StudentLogin from './pages/student/Login';
import StudentSignup from './pages/student/Signup';
import StudentDashboard from './pages/student/Dashboard';
import FeeStructure from './pages/student/FeeStructure';
import PayFee from './pages/student/PayFee';
import Transactions from './pages/student/Transactions';
import ReceiptView from './pages/student/ReceiptView';
import StudentProfile from './pages/student/Profile';
import Notifications from './pages/student/Notifications';
import SupportTicket from './pages/student/SupportTicket';
import Announcements from './pages/student/Announcements';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminSignup from './pages/admin/Signup';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageFees from './pages/admin/ManageFees';
import AllPayments from './pages/admin/AllPayments';
import StudentStatus from './pages/admin/StudentStatus';
import Reports from './pages/admin/Reports';
import SendReminders from './pages/admin/SendReminders';
import StudentManagement from './pages/admin/StudentManagement';
import BulkUpload from './pages/admin/BulkUpload';
import ActivityLog from './pages/admin/ActivityLog';

// Layout Components
import Layout from './components/Layout';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/login" element={<StudentLogin />} />
      <Route path="/student/login" element={<StudentLogin />} />
      <Route path="/student/signup" element={<StudentSignup />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/signup" element={<AdminSignup />} />

      {/* Redirect root */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.role === 'admin'
              ? '/admin/dashboard'
              : '/student/dashboard'} replace />
          ) : (
            <Navigate to="/student/login" replace />
          )
        }
      />

      {/* Student Routes */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <StudentDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/fee-structure"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <FeeStructure />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/pay-fee"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <PayFee />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/transactions"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <Transactions />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/receipt/:id"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <ReceiptView />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <StudentProfile />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/notifications"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <Notifications />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/support"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <SupportTicket />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/announcements"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <Announcements />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/manage-fees"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <ManageFees />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <AllPayments />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/student-status"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <StudentStatus />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/reminders"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <SendReminders />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/students"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <StudentManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/bulk-upload"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <BulkUpload />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/activity-log"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <ActivityLog />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default AppRoutes;
