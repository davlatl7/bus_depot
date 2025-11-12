// Этот файл больше не используется и был заменен на RoleRouter в App.tsx
// Для совместимости файл сохранен
import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, CircularProgress } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import DirectorDashboard from './DirectorDashboard';
import DriverDashboard from './DriverDashboard';
import MechanicDashboard from './MechanicDashboard';

/**
 * @deprecated Этот компонент заменен на RoleRouter в App.tsx
 * и больше не должен использоваться
 */
const Dashboard: React.FC = () => {
  const { user, loading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Add a small delay to simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Логируем информацию для отладки
    console.log('Dashboard - User data:', user);
  }, [user]);

  if (loading || isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="80vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h5" color="error">
          Пользователь не найден
        </Typography>
        <Typography variant="body1" sx={{ mt: 2 }}>
          Пожалуйста, выйдите из системы и войдите снова.
        </Typography>
      </Paper>
    );
  }

  // Render dashboard based on user role
  if (user.role === 'director') {
    return <DirectorDashboard />;
  } else if (user.role === 'driver') {
    return <DriverDashboard />;
  } else if (user.role === 'mechanic' || user.role === 'master') {
    return <MechanicDashboard />;
  }

  // Fallback for unknown roles
  return (
    <Paper sx={{ p: 3, mt: 3 }}>
      <Typography variant="h5">
        Добро пожаловать, {user.fullName}
      </Typography>
      <Typography variant="body1" sx={{ mt: 2 }}>
        У вас нет доступной панели управления для вашей роли: {user.role}
      </Typography>
    </Paper>
  );
};

export default Dashboard;
 