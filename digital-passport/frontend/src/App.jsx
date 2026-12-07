import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import RoleSelectionPage from './pages/RoleSelectionPage';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import StartupDashboard from './pages/StartupDashboard';
import AdminDashboard from './pages/AdminDashboard';
import GovernmentDashboard from './pages/GovernmentDashboard';

function ProtectedRoute({ allowedRole, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/portals" replace />;
  if (user.role !== allowedRole) return <Navigate to={`/dashboard/${user.role}`} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-white text-terracotta-700 flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/portals" element={<RoleSelectionPage />} />
              <Route path="/auth/:role" element={<AuthPage />} />
              <Route
                path="/dashboard/user"
                element={
                  <ProtectedRoute allowedRole="user">
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/startup"
                element={
                  <ProtectedRoute allowedRole="startup">
                    <StartupDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/government"
                element={
                  <ProtectedRoute allowedRole="government">
                    <GovernmentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
