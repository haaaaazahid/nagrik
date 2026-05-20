import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import NotificationToast from './components/NotificationToast';
import Home from './pages/Home';
import Report from './pages/Report';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ComplaintDetails from './pages/ComplaintDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';

const queryClient = new QueryClient();

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

const PageWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        <Route path="/" element={
          <PrivateRoute>
            <PageWrapper><Home /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/report" element={
          <PrivateRoute>
            <PageWrapper><Report /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/dashboard" element={
          <PrivateRoute>
            <PageWrapper><Dashboard /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/settings" element={
          <PrivateRoute>
            <PageWrapper><Settings /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/notifications" element={
          <PrivateRoute>
            <PageWrapper><Notifications /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/admin" element={
          <PrivateRoute allowedRoles={['admin', 'super_admin']}>
            <PageWrapper><AdminDashboard /></PageWrapper>
          </PrivateRoute>
        } />

        <Route path="/complaint/:id" element={
          <PrivateRoute>
            <PageWrapper><ComplaintDetails /></PageWrapper>
          </PrivateRoute>
        } />
      </Routes>
    </AnimatePresence>
  );
};

const AppInner = () => {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-background text-white selection:bg-primary/30 bg-mesh">
        <Navbar />
        <NotificationToast />
        <main className="container mx-auto px-4 pt-24 pb-12">
          <AnimatedRoutes />
        </main>
      </div>
    </AuthProvider>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppInner />
      </Router>
    </QueryClientProvider>
  );
}

export default App;