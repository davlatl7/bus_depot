import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  IconButton,
  Chip,
  InputLabel,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import { userApi } from '../services/api';

interface User {
  id?: number;
  ID?: number;
  fullName?: string;
  name?: string;
  email: string;
  phone: string;
  role: string;
  status: string;
}

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await userApi.getAll();
        console.log('Fetched users:', response.data);
        
        // Убедимся, что у каждого пользователя есть поле id (даже если в API оно называется ID)
        const responseData = Array.isArray(response.data) ? response.data : [];
        const processedUsers = responseData.map((user: any) => ({
          ...user,
          id: user.id || user.ID // Поддерживаем оба варианта
        }));
        
        setUsers(processedUsers);
      } catch (error) {
        console.error('Error fetching users:', error);
        setError('Не удалось загрузить список пользователей');
      } finally {
        setLoading(false);
      }
    };
    
    fetchUsers();
  }, []);

  // Добавляем эффект для отслеживания изменений в массиве пользователей
  useEffect(() => {
    console.log('Users state updated:', users);
    // Принудительно вызываем фильтрацию при изменении массива пользователей
    filterUsers();
  }, [users]);

  useEffect(() => {
    if (roleFilter !== 'all' || statusFilter !== 'all') {
      console.log('Filters changed, applying filters');
      filterUsers();
    }
  }, [roleFilter, statusFilter]);

  const filterUsers = () => {
    console.log('Filtering users. Current filters:', { roleFilter, statusFilter });
    console.log('Users to filter:', users);
    
    let filtered = [...users];
    
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    console.log('Filtered users:', filtered);
    setFilteredUsers(filtered);
  };

  const handleRoleChange = (event: SelectChangeEvent) => {
    setRoleFilter(event.target.value);
  };

  const handleStatusChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
  };

  const handleAddUser = () => {
    setCurrentUser(null);
    setOpenDialog(true);
  };

  const handleEditUser = (user: User) => {
    console.log('Trying to edit user:', JSON.stringify(user, null, 2));
    
    // Проверяем, есть ли ID в объекте user или в свойстве ID
    const userId = user?.id || user?.ID;
    
    if (!userId) {
      console.error('Cannot edit user: Invalid user or user ID is missing', user);
      return;
    }
    
    console.log('Editing user with ID:', userId);
    
    // Создаем копию пользователя с правильным ID
    const userWithCorrectId = { ...user, id: userId };
    setCurrentUser(userWithCorrectId);
    setOpenDialog(true);
  };

  const handleDeleteUser = async (id: number | undefined) => {
    console.log('Trying to delete user with ID:', id);
    
    if (id === undefined || id === null) {
      console.error('Cannot delete user: Invalid ID', id);
      return;
    }
    
    if (window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      try {
        console.log('Deleting user with ID:', id);
        const response = await userApi.delete(id);
        console.log('Delete response:', response);
        
        console.log('Users before filter:', users);
        // Фильтруем пользователей, учитывая оба возможных поля ID
        const filteredUsers = users.filter(user => {
          const userId = user.id || user.ID;
          const shouldKeep = userId !== id;
          console.log(`User ID: ${userId}, Delete ID: ${id}, Keep: ${shouldKeep}`);
          return shouldKeep;
        });
        console.log('Users after filter:', filteredUsers);
        
        setUsers(filteredUsers);
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSaveUser = async (event: React.FormEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const userData = {
      fullName: formData.get('fullName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      role: formData.get('role') as string,
      status: formData.get('status') as string,
    };
    
    // Add password for new users
    if (!currentUser) {
      Object.assign(userData, { password: formData.get('password') as string });
    }
    
    try {
      if (currentUser) {
        // Получаем ID пользователя (может быть в id или ID)
        const userId = currentUser.id || currentUser.ID;
        
        if (!userId) {
          console.error('Cannot update user: Invalid ID', currentUser);
          return;
        }
        
        console.log('Updating user with ID:', userId, userData);
        const response = await userApi.update(userId, userData);
        const updatedUser = response.data as User;
        console.log('Updated user:', updatedUser);
        
        // Обновляем пользователя в списке, учитывая возможные варианты ID
        setUsers(users.map(user => {
          const existingUserId = user.id || user.ID;
          return existingUserId === userId ? updatedUser : user;
        }));
      } else {
        console.log('Creating new user:', userData);
        const response = await userApi.create(userData);
        const newUser = response.data as User;
        console.log('Created user:', newUser);
        setUsers([...users, newUser]);
      }
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const getStatusChip = (status: string) => {
    const color = status === 'active' ? '#81C784' : '#9E9E9E';
    const label = status === 'active' ? 'Активен' : 'Неактивен';
    
    return (
      <Chip 
        label={label} 
        sx={{ 
          bgcolor: color,
          color: status === 'active' ? '#fff' : '#000',
          fontWeight: 500,
          borderRadius: '4px',
          minWidth: '80px',
          justifyContent: 'center'
        }} 
      />
    );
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

  // Функция для отображения роли пользователя на русском языке
  const getRoleDisplay = (role: string): string => {
    const roleMap: { [key: string]: string } = {
      'director': 'Директор',
      'driver': 'Водитель',
      'mechanic': 'Мастер'
    };
    return roleMap[role] || role;
  };

  // Функция для отображения статуса пользователя на русском языке
  const getStatusDisplay = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      'active': 'Активен',
      'inactive': 'Неактивен'
    };
    return statusMap[status] || status;
  };

  // Функция для получения полной информации о пользователе
  const getUserFullInfo = (user: User): string => {
    return `${user.fullName || 'Без имени'} (${user.email || 'Без email'}, ${user.phone || 'Без телефона'})`;
  };

  if (loading) {
    return <Typography>Загрузка...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Пользователи
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={handleAddUser}
          sx={{ bgcolor: '#3f51b5' }}
        >
          Добавить пользователя
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="role-filter-label">Роль</InputLabel>
            <Select
              labelId="role-filter-label"
              id="role-filter"
              value={roleFilter}
              label="Роль"
              onChange={handleRoleChange}
            >
              <MenuItem value="all">Все роли</MenuItem>
              <MenuItem value="director">Директор</MenuItem>
              <MenuItem value="driver">Водитель</MenuItem>
              <MenuItem value="mechanic">Мастер</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="status-filter-label">Статус</InputLabel>
            <Select
              labelId="status-filter-label"
              id="status-filter"
              value={statusFilter}
              label="Статус"
              onChange={handleStatusChange}
            >
              <MenuItem value="all">Все статусы</MenuItem>
              <MenuItem value="active">Активен</MenuItem>
              <MenuItem value="inactive">Неактивен</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>ФИО</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Телефон</TableCell>
              <TableCell>Роль</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                // Извлекаем ID из объекта пользователя (может быть id или ID)
                const userId = user?.id || user?.ID;
                
                return (
                  <TableRow key={userId || Math.random()}>
                    <TableCell>{user.fullName || user.name || 'Н/Д'}</TableCell>
                    <TableCell>{user.email || 'Н/Д'}</TableCell>
                    <TableCell>{user.phone || 'Н/Д'}</TableCell>
                    <TableCell>{getRoleDisplay(user.role || '')}</TableCell>
                    <TableCell>{getStatusDisplay(user.status || 'inactive')}</TableCell>
                    <TableCell align="center">
                      <IconButton color="primary" onClick={() => handleEditUser(user)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDeleteUser(userId)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  {loading ? 'Загрузка данных...' : 'Нет доступных пользователей'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveUser}>
          <DialogTitle>
            {currentUser ? 'Редактировать пользователя' : 'Добавить пользователя'}
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Заполните информацию о пользователе
            </DialogContentText>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                name="fullName"
                label="ФИО"
                fullWidth
                required
                defaultValue={currentUser?.fullName || ''}
              />
              <TextField
                name="email"
                label="Email"
                type="email"
                fullWidth
                required
                defaultValue={currentUser?.email || ''}
              />
              <TextField
                name="phone"
                label="Телефон"
                fullWidth
                required
                defaultValue={currentUser?.phone || ''}
              />
              {!currentUser && (
                <TextField
                  name="password"
                  label="Пароль"
                  type="password"
                  fullWidth
                  required
                />
              )}
              <FormControl fullWidth>
                <InputLabel id="role-label">Роль</InputLabel>
                <Select
                  labelId="role-label"
                  name="role"
                  label="Роль"
                  defaultValue={currentUser?.role || 'driver'}
                >
                  <MenuItem value="director">Директор</MenuItem>
                  <MenuItem value="driver">Водитель</MenuItem>
                  <MenuItem value="mechanic">Мастер</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel id="status-label">Статус</InputLabel>
                <Select
                  labelId="status-label"
                  name="status"
                  label="Статус"
                  defaultValue={currentUser?.status || 'active'}
                >
                  <MenuItem value="active">Активен</MenuItem>
                  <MenuItem value="inactive">Неактивен</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Отмена</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#3f51b5' }}>
              Сохранить
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default UsersPage; 