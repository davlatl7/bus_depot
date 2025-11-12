import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Button,
  Card,
  CardContent,
  CardActions
} from '@mui/material';
import {
  Build as BuildIcon,
  DirectionsBus as BusIcon,
  CheckCircle as CheckCircleIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface MaintenanceRequest {
  id: number;
  busId: number;
  bus: {
    licensePlate: string;
    model: string;
  };
  problem: string;
  driverId: number;
  driver: {
    fullName: string;
  };
  status: string;
  createdAt: string;
}

const MechanicDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pendingRequests, setPendingRequests] = useState<MaintenanceRequest[]>([]);
  const [inProgressRequests, setInProgressRequests] = useState<MaintenanceRequest[]>([]);
  const [completedRequests, setCompletedRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAssigned: 0,
    pendingCount: 0,
    inProgressCount: 0,
    completedCount: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // In a real app, we would fetch this data from the API
        // For now, we'll use mock data
        
        // Mock maintenance requests
        const mockRequests = [
          {
            id: 1,
            busId: 1,
            bus: { licensePlate: 'А123БВ', model: 'ЛиАЗ-5292' },
            problem: 'Проблема с тормозной системой',
            driverId: 1,
            driver: { fullName: 'Смирнов А.В.' },
            status: 'ожидание',
            createdAt: '2023-06-15'
          },
          {
            id: 2,
            busId: 2,
            bus: { licensePlate: 'В456ГД', model: 'ПАЗ-3204' },
            problem: 'Замена масла и фильтров',
            driverId: 2,
            driver: { fullName: 'Иванов И.И.' },
            status: 'в работе',
            createdAt: '2023-06-14'
          },
          {
            id: 3,
            busId: 3,
            bus: { licensePlate: 'Е789ЖЗ', model: 'НефАЗ-5299' },
            problem: 'Проверка электрооборудования',
            driverId: 3,
            driver: { fullName: 'Петров П.П.' },
            status: 'в работе',
            createdAt: '2023-06-13'
          },
          {
            id: 4,
            busId: 4,
            bus: { licensePlate: 'К012ЛМ', model: 'ЛиАЗ-5292' },
            problem: 'Замена лобового стекла',
            driverId: 1,
            driver: { fullName: 'Смирнов А.В.' },
            status: 'завершено',
            createdAt: '2023-06-12'
          },
          {
            id: 5,
            busId: 5,
            bus: { licensePlate: 'Н345ОП', model: 'ПАЗ-3204' },
            problem: 'Диагностика двигателя',
            driverId: 2,
            driver: { fullName: 'Иванов И.И.' },
            status: 'завершено',
            createdAt: '2023-06-11'
          }
        ];
        
        // Filter requests by status
        const pending = mockRequests.filter(req => req.status === 'ожидание');
        const inProgress = mockRequests.filter(req => req.status === 'в работе');
        const completed = mockRequests.filter(req => req.status === 'завершено');
        
        setPendingRequests(pending);
        setInProgressRequests(inProgress);
        setCompletedRequests(completed);
        
        // Set stats
        setStats({
          totalAssigned: mockRequests.length,
          pendingCount: pending.length,
          inProgressCount: inProgress.length,
          completedCount: completed.length
        });
      } catch (error) {
        console.error('Error fetching mechanic dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const getStatusChip = (status: string) => {
    let color = '';
    switch (status) {
      case 'в работе':
        color = '#FFB74D';
        break;
      case 'завершено':
        color = '#81C784';
        break;
      case 'ожидание':
        color = '#E57373';
        break;
      default:
        color = '#9E9E9E';
    }
    
    return (
      <Chip 
        label={status} 
        sx={{ 
          bgcolor: color,
          color: status === 'завершено' ? '#fff' : '#000',
          fontWeight: 500,
          borderRadius: '4px',
          minWidth: '80px',
          justifyContent: 'center'
        }} 
      />
    );
  };

  if (loading) {
    return (
      <Container>
        <Typography>Загрузка...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h5" gutterBottom>
        Панель управления механика
      </Typography>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: '#e3f2fd',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: -15, right: -15, opacity: 0.2 }}>
              <BuildIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Всего заявок
            </Typography>
            <Typography variant="h3" component="div">
              {stats.totalAssigned}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Назначено на вас
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: '#ffebee',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: -15, right: -15, opacity: 0.2 }}>
              <AssignmentIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Ожидают
            </Typography>
            <Typography variant="h3" component="div">
              {stats.pendingCount}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Требуют внимания
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: '#fff3e0',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: -15, right: -15, opacity: 0.2 }}>
              <BuildIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              В работе
            </Typography>
            <Typography variant="h3" component="div">
              {stats.inProgressCount}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Текущие задачи
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: '#e8f5e9',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: -15, right: -15, opacity: 0.2 }}>
              <CheckCircleIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Завершено
            </Typography>
            <Typography variant="h3" component="div">
              {stats.completedCount}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              За последние 30 дней
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Maintenance Requests */}
      <Grid container spacing={3}>
        {/* Pending Requests */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AssignmentIcon sx={{ mr: 1, color: '#E57373' }} />
              <Typography variant="h6">Ожидающие заявки</Typography>
            </Box>
            
            {pendingRequests.length > 0 ? (
              <List>
                {pendingRequests.map((request) => (
                  <React.Fragment key={request.id}>
                    <Card sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography variant="subtitle1">
                          {request.bus.model} ({request.bus.licensePlate})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Проблема: {request.problem}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Водитель: {request.driver.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Дата: {new Date(request.createdAt).toLocaleDateString('ru-RU')}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button 
                          size="small" 
                          onClick={() => navigate(`/maintenance/${request.id}`)}
                        >
                          Подробнее
                        </Button>
                        <Button 
                          size="small" 
                          variant="contained" 
                          sx={{ ml: 'auto', bgcolor: '#3f51b5' }}
                        >
                          Принять в работу
                        </Button>
                      </CardActions>
                    </Card>
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Нет ожидающих заявок
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* In Progress Requests */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BuildIcon sx={{ mr: 1, color: '#FFB74D' }} />
              <Typography variant="h6">Заявки в работе</Typography>
            </Box>
            
            {inProgressRequests.length > 0 ? (
              <List>
                {inProgressRequests.map((request) => (
                  <React.Fragment key={request.id}>
                    <Card sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography variant="subtitle1">
                          {request.bus.model} ({request.bus.licensePlate})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Проблема: {request.problem}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Водитель: {request.driver.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Дата: {new Date(request.createdAt).toLocaleDateString('ru-RU')}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button 
                          size="small" 
                          onClick={() => navigate(`/maintenance/${request.id}`)}
                        >
                          Подробнее
                        </Button>
                        <Button 
                          size="small" 
                          variant="contained" 
                          sx={{ ml: 'auto', bgcolor: '#4CAF50' }}
                        >
                          Завершить
                        </Button>
                      </CardActions>
                    </Card>
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Нет заявок в работе
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Recently Completed */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CheckCircleIcon sx={{ mr: 1, color: '#81C784' }} />
              <Typography variant="h6">Недавно завершенные</Typography>
            </Box>
            
            {completedRequests.length > 0 ? (
              <Grid container spacing={2}>
                {completedRequests.map((request) => (
                  <Grid item xs={12} md={6} lg={4} key={request.id}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1">
                          {request.bus.model} ({request.bus.licensePlate})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Проблема: {request.problem}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Водитель: {request.driver.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Завершено: {new Date(request.createdAt).toLocaleDateString('ru-RU')}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button 
                          size="small" 
                          onClick={() => navigate(`/maintenance/${request.id}`)}
                        >
                          Подробнее
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Нет завершенных заявок
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default MechanicDashboard; 