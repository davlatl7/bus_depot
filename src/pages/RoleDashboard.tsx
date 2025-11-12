import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import DirectorDashboard from './dashboard/DirectorDashboard';
import DriverDashboard from './dashboard/DriverDashboard';
import MasterDashboard from './dashboard/MasterDashboard';

/**
 * Компонент, который отображает разные дашборды в зависимости от роли пользователя
 */
const RoleDashboard: React.FC = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5">Необходима авторизация</Typography>
      </Box>
    );
  }

  // Показываем разные дашборды в зависимости от роли пользователя
  switch (user.role) {
    case 'director':
      return <DirectorDashboard />;
    case 'driver':
      return <DriverDashboard />;
    case 'master':
      return <MasterDashboard />;
    default:
      return (
        <Box sx={{ p: 3 }}>
          <Typography variant="h5">Добро пожаловать, {user.fullName}</Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            Роль: {user.role}
          </Typography>
        </Box>
      );
  }
};

export default RoleDashboard; 