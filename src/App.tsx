import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Components
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import RoleRoute from './components/RoleRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BusesPage from './pages/BusesPage';
import UsersPage from './pages/UsersPage';
import MaintenancePage from './pages/MaintenancePage';
import MaintenanceReportsPage from './pages/MaintenanceReportsPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      <Route path="/" element={<Layout />}>
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/buses" element={<BusesPage />} />
          <Route 
            path="/users" 
            element={
              <RoleRoute allowedRoles={['director']}>
                <UsersPage />
              </RoleRoute>
            } 
          />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/reports/maintenance" element={<MaintenanceReportsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default App; 