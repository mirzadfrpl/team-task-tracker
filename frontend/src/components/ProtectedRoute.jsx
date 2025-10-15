import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-center p-8 text-xl">Loading...</div>; 
  }

  // Jika user belum login, redirect ke halaman login
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;