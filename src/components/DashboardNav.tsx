import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useAuth } from '../hooks/useAuth';

interface DashboardNavProps {
  title?: string;
}

const DashboardNav: React.FC<DashboardNavProps> = ({ title = 'Автобусный парк' }) => {
  const { logout, user } = useAuth();

  const getRoleDisplay = () => {
    if (!user) return '';
    
    switch (user.role) {
      case 'director':
        return 'Директор';
      case 'driver':
        return 'Водитель';
      case 'master':
        return 'Мастер';
      default:
        return user.role;
    }
  };

  return (
    <AppBar position="static" color="primary" elevation={0}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {user && (
            <Typography variant="body2" sx={{ mr: 2 }}>
              {user.email} ({getRoleDisplay()})
            </Typography>
          )}
          <Button color="inherit" onClick={logout}>
            Выйти
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default DashboardNav; 