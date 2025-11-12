import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Avatar,
  Grid
} from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import { userApi } from '../services/api';

interface User {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
}

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      await userApi.updateProfile({
        fullName,
        email,
        phone
      });
      setMessage('Профиль успешно обновлен');
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Ошибка при обновлении профиля');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!password) {
      setMessage('Введите новый пароль');
      return;
    }

    try {
      await userApi.updatePassword({ password });
      setPassword('');
      setMessage('Пароль успешно изменен');
    } catch (error) {
      console.error('Error changing password:', error);
      setMessage('Ошибка при изменении пароля');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('');
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'director':
        return 'Директор';
      case 'driver':
        return 'Водитель';
      case 'mechanic':
        return 'Мастер';
      default:
        return role;
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 500 }}>
        Профиль
      </Typography>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 100,
              height: 100,
              bgcolor: '#3f51b5',
              fontSize: '2.5rem',
              mr: 3
            }}
          >
            {user?.fullName ? getInitials(user.fullName) : 'ИП'}
          </Avatar>
          <Box>
            <Typography variant="h5">{user?.fullName}</Typography>
            <Typography variant="body1" color="text.secondary">
              {user?.role ? getRoleText(user.role) : ''}
            </Typography>
          </Box>
        </Box>

        {message && (
          <Typography 
            sx={{ 
              mb: 2, 
              p: 1, 
              bgcolor: message.includes('успешно') ? '#e8f5e9' : '#ffebee',
              borderRadius: 1
            }}
          >
            {message}
          </Typography>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              ФИО
            </Typography>
            <Box component="form" onSubmit={handleProfileUpdate}>
              <TextField
                fullWidth
                label="ФИО"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Телефон"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                margin="normal"
                required
              />
              <Button
                type="submit"
                variant="contained"
                sx={{ mt: 2, bgcolor: '#3f51b5' }}
              >
                Сохранить изменения
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Новый пароль
            </Typography>
            <Box component="form" onSubmit={handlePasswordChange}>
              <TextField
                fullWidth
                label="Введите новый пароль"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
              />
              <Button
                type="submit"
                variant="contained"
                sx={{ mt: 2, bgcolor: '#3f51b5' }}
              >
                Сохранить изменения
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ProfilePage; 