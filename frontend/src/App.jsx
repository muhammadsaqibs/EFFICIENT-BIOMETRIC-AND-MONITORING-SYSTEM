import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/authContext';
import { useContext } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Page Components
import Login from './components/pages/Login.jsx';
import Signup from './components/pages/Signup.jsx';
import LandingPage from './components/pages/LandingPage.jsx';
import FaceRegistration from './components/pages/FaceRegistration.jsx';
import UserDashboard from './components/pages/User/Dashboard.jsx';
import AdminDashboard from './components/pages/Admin/Overview.jsx';
import LiveLogs from './components/pages/Admin/LiveLogs.jsx';
import SuspiciousFaces from './components/pages/Admin/SuspiciousFaces.jsx';

// ===== PROTECTED ROUTE COMPONENT =====
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
          <ToastContainer 
            position="top-right" 
            autoClose={10000} 
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick={false}
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />
          <Routes>
            {/* ===== PUBLIC ROUTES ===== */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* ===== USER ROUTES (Protected) ===== */}
            <Route
              path="/face-register"
              element={
                <ProtectedRoute>
                  <FaceRegistration />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredRole="user">
                  <UserDashboard />
                </ProtectedRoute>
              }
            />

            {/* ===== ADMIN ROUTES (Protected) ===== */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/logs"
              element={
                <ProtectedRoute requiredRole="admin">
                  <LiveLogs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/suspicious-faces"
              element={
                <ProtectedRoute requiredRole="admin">
                  <SuspiciousFaces />
                </ProtectedRoute>
              }
            />

            {/* ===== DEFAULT ROUTE — Landing Page ===== */}
            <Route path="/" element={<LandingPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;