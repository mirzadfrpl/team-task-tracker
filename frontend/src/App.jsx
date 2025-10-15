import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Halaman
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TaskListPage from './pages/TaskListPage';
import TaskDetailPage from './pages/TaskDetailPage';
import Layout from './components/Layout'; 

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Rute Publik */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rute Terproteksi (Semua rute di bawah ini memerlukan login) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} /> {/* Root ke Dashboard */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tasks" element={<TaskListPage />} />
              <Route path="/tasks/:id" element={<TaskDetailPage />} />
            </Route>
          </Route>
          
          {/* Rute Catch-all untuk 404 sederhana */}
          <Route path="*" element={<div className="text-center p-20 text-3xl font-bold">404 | Page Not Found</div>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;