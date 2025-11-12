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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  DirectionsBus as BusIcon,
  Schedule as ScheduleIcon,
  Build as BuildIcon,
} from '@mui/icons-material';
import { driverService } from '../services/api';

interface Bus {
  id: number;
  licensePlate: string;
  model: string;
  year: number;
  status: string;
}

interface Schedule {
  id: number;
  route: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
}

const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const [assignedBus, setAssignedBus] = useState<Bus | null>(null);
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // In a real app, we would fetch this data from the API
        // For now, we'll use mock data
        
        // Mock assigned bus data
        const mockBus = {
          id: 1,
          licensePlate: "А123БВ",
          model: "ЛиАЗ-5292",
          year: 2020,
          status: "в рейсе"
        };
        setAssignedBus(mockBus);
        
        // Mock schedule data
        const mockSchedule = [
          { id: 1, route: "Маршрут №15", date: "2023-06-15", startTime: "08:00", endTime: "16:00", status: "завершено" },
          { id: 2, route: "Маршрут №15", date: "2023-06-16", startTime: "08:00", endTime: "16:00", status: "в пути" },
          { id: 3, route: "Маршрут №15", date: "2023-06-17", startTime: "08:00", endTime: "16:00", status: "запланировано" },
          { id: 4, route: "Маршрут №15", date: "2023-06-18", startTime: "08:00", endTime: "16:00", status: "запланировано" },
          { id: 5, route: "Маршрут №15", date: "2023-06-19", startTime: "08:00", endTime: "16:00", status: "запланировано" }
        ];
        setSchedule(mockSchedule);
        
        // Try to fetch real data from the API if available
        try {
          const busResponse = await driverService.getAssignedBus();
          if (busResponse) {
            setAssignedBus(busResponse);
          }
        } catch (error) {
          console.log('Using mock data for assigned bus');
        }
      } catch (error) {
        console.error('Error fetching driver dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const getStatusChip = (status: string) => {
    let color = '';
    switch (status) {
      case 'в рейсе':
      case 'в пути':
        color = '#81C784';
        break;
      case 'в ремонте':
        color = '#FFB74D';
        break;
      case 'свободен':
        color = '#64B5F6';
        break;
      case 'запланировано':
        color = '#9575CD';
        break;
      case 'завершено':
        color = '#A1A1A1';
        break;
      default:
        color = '#9E9E9E';
    }
    
    return (
      <Chip 
        label={status} 
        sx={{ 
          bgcolor: color,
          color: status === 'в рейсе' || status === 'в пути' ? '#fff' : '#000',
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
        Панель управления водителя
      </Typography>
      
      <Grid container spacing={3}>
        {/* Assigned Bus */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BusIcon sx={{ mr: 1, color: '#3f51b5' }} />
              <Typography variant="h6">Назначенный автобус</Typography>
            </Box>
            
            {assignedBus ? (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Госномер:</Typography>
                  <Typography variant="body1">{assignedBus.licensePlate}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Модель:</Typography>
                  <Typography variant="body1">{assignedBus.model}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Год выпуска:</Typography>
                  <Typography variant="body1">{assignedBus.year}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Статус:</Typography>
                  {getStatusChip(assignedBus.status)}
                </Box>
              </Box>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Автобус не назначен
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Today's Schedule */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <ScheduleIcon sx={{ mr: 1, color: '#3f51b5' }} />
              <Typography variant="h6">Расписание на сегодня</Typography>
            </Box>
            
            {schedule.length > 0 ? (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Маршрут:</Typography>
                  <Typography variant="body1">{schedule[0].route}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Начало:</Typography>
                  <Typography variant="body1">{schedule[0].startTime}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Окончание:</Typography>
                  <Typography variant="body1">{schedule[0].endTime}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" fontWeight="bold">Статус:</Typography>
                  {getStatusChip(schedule[0].status)}
                </Box>
              </Box>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Нет запланированных рейсов на сегодня
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Maintenance Request */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BuildIcon sx={{ mr: 1, color: '#3f51b5' }} />
              <Typography variant="h6">Заявки на ремонт</Typography>
            </Box>
            
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              При обнаружении неисправности в автобусе, создайте заявку на ремонт в разделе "Заявки на ремонт"
            </Typography>
          </Paper>
        </Grid>
        
        {/* Upcoming Schedule */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <ScheduleIcon sx={{ mr: 1, color: '#3f51b5' }} />
              <Typography variant="h6">Расписание на неделю</Typography>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Дата</TableCell>
                    <TableCell>Маршрут</TableCell>
                    <TableCell>Начало</TableCell>
                    <TableCell>Окончание</TableCell>
                    <TableCell>Статус</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {schedule.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{new Date(item.date).toLocaleDateString('ru-RU')}</TableCell>
                      <TableCell>{item.route}</TableCell>
                      <TableCell>{item.startTime}</TableCell>
                      <TableCell>{item.endTime}</TableCell>
                      <TableCell>{getStatusChip(item.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DriverDashboard; 