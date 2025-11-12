import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Link,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent
} from '@mui/material';
import PasswordField from '../components/PasswordField';
import { authApi } from '../services/api';
import { showError, showSuccess } from '../utils/notifications';

interface FormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Состояние формы
  const [formValues, setFormValues] = useState<FormValues>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Обработчик изменения полей формы
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues({
      ...formValues,
      [name]: value
    });
  };

  // Обработчик изменения select
  const handleSelectChange = (e: SelectChangeEvent) => {
    setFormValues({
      ...formValues,
      role: e.target.value
    });
  };

  // Обработчик отправки формы
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Сбрасываем сообщения
    setError('');
    setSuccess('');
    
    // Валидация полей
    if (!formValues.name || !formValues.email || !formValues.password || !formValues.confirmPassword || !formValues.role) {
      setError('Пожалуйста, заполните все поля');
      return;
    }
    
    // Проверяем совпадение паролей
    if (formValues.password !== formValues.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    
    // Проверяем длину пароля
    if (formValues.password.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }
    
    // Устанавливаем состояние загрузки
    setLoading(true);
    
    try {
      // Отправляем запрос на регистрацию
      await authApi.register({
        name: formValues.name,
        email: formValues.email,
        password: formValues.password,
        role: formValues.role
      });
      
      // Устанавливаем сообщение об успехе
      setSuccess('Регистрация успешна! Сейчас вы будете перенаправлены на страницу входа.');
      showSuccess('Регистрация прошла успешно');
      
      // Перенаправляем на страницу входа через 2 секунды
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      // Устанавливаем сообщение об ошибке
      setError(error.message || 'Произошла ошибка при регистрации');
      showError(error.message || 'Произошла ошибка при регистрации');
    } finally {
      // Сбрасываем состояние загрузки
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" className="auth-container">
      <Paper elevation={3} className="auth-card">
        <Box className="auth-header">
          <Typography variant="h5" component="h1">
            Регистрация пользователя
          </Typography>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} className="success-message">
            {success}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
            required
            fullWidth
            id="name"
            label="ФИО"
            name="name"
            autoComplete="name"
            value={formValues.name}
            onChange={handleChange}
            autoFocus
          />
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email"
            name="email"
            autoComplete="email"
            value={formValues.email}
            onChange={handleChange}
          />
          
          <PasswordField
            margin="normal"
            required
            fullWidth
            id="password"
            label="Пароль"
            name="password"
            autoComplete="new-password"
            value={formValues.password}
            onChange={handleChange}
          />
          
          <PasswordField
            margin="normal"
            required
            fullWidth
            id="confirmPassword"
            label="Повтор пароля"
            name="confirmPassword"
            autoComplete="new-password"
            value={formValues.confirmPassword}
            onChange={handleChange}
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel id="role-label">Роль</InputLabel>
            <Select
              labelId="role-label"
              id="role"
              name="role"
              value={formValues.role}
              label="Роль"
              onChange={handleSelectChange}
            >
              <MenuItem value="driver">Водитель</MenuItem>
              <MenuItem value="master">Мастер</MenuItem>
            </Select>
          </FormControl>
          
          <Box className="form-actions">
            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? (
                <>
                  <CircularProgress size={24} className="loading-spinner" />
                  Регистрация...
                </>
              ) : (
                'Зарегистрироваться'
              )}
            </Button>
            
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              component={RouterLink}
              to="/login"
              disabled={loading}
              sx={{ mt: 1 }}
              startIcon={<span className="material-icons">arrow_back</span>}
            >
              Назад ко входу
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default RegisterPage; 