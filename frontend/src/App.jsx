import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FileProvider } from './context/FileContext';

// Pages
import { Landing } from './pages/Landing/Landing';
import { Login } from './pages/Login/Login';
import { Register } from './pages/Register/Register';
import { ForgotPassword } from './pages/ForgotPassword/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword/ResetPassword';
import { EmailVerification } from './pages/EmailVerification/EmailVerification';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { MyFiles } from './pages/MyFiles/MyFiles';
import { SharedFiles } from './pages/SharedFiles/SharedFiles';
import { Upload } from './pages/Upload/Upload';
import { Security } from './pages/Security/Security';
import { IntrusionDetection } from './pages/IntrusionDetection/IntrusionDetection';
import { Profile } from './pages/Profile/Profile';
import { Settings } from './pages/Settings/Settings';
import { Admin } from './pages/Admin/Admin';
import { NotFound } from './pages/NotFound/NotFound';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Admin Route Wrapper
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return isAdmin ? children : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FileProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<EmailVerification />} />

              {/* Protected Workspace Console Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/files" element={<ProtectedRoute><MyFiles /></ProtectedRoute>} />
              <Route path="/shared" element={<ProtectedRoute><SharedFiles /></ProtectedRoute>} />
              <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
              <Route path="/security" element={<ProtectedRoute><Security /></ProtectedRoute>} />
              <Route path="/ids" element={<ProtectedRoute><IntrusionDetection /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

              {/* Admin Gatekeeper Route */}
              <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />

              {/* Catch-all 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            
            {/* Global toast notification system */}
            <Toaster 
              position="top-right"
              toastOptions={{
                className: 'dark:bg-slate-900 dark:text-slate-100 border dark:border-slate-800/80 rounded-xl text-xs font-semibold p-3.5 shadow-xl',
                duration: 4000,
              }}
            />
          </BrowserRouter>
        </FileProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
