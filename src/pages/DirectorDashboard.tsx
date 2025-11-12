import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Button,
  Divider,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  DirectionsBus as BusIcon,
  People as PeopleIcon,
  Build as BuildIcon,
  Assessment as AssessmentIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { busApi, userApi, maintenanceRequestApi, maintenanceReportApi } from '../services/api';
import { BusStatusChart, BusModelPieChart, MaintenanceCostChart } from '../components/charts';

// Define interfaces for our data
interface BusStatusByModel {
  model: string;
  inRoute: number;
  inMaintenance: number;
  available: number;
  total: number;
}

interface BusModelData {
  model: string;
  count: number;
}

interface MaintenanceCostData {
  date: string;
  cost: number;
  maintenanceType?: string;
}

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

// Bus status type
interface BusStats {
  totalBuses: number;
  inUse: number;
  maintenance: number;
  available: number;
}

// Driver schedule type
interface DriverScheduleItem {
  id: number;
  driver: {
    id: number;
    fullName: string;
  };
  bus: {
    id: number;
    number: string;
  };
  route: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
}

// Демо-данные для графиков
const demoBusStatusByModel: BusStatusByModel[] = [
  { model: 'ЛиАЗ', inRoute: 6, inMaintenance: 2, available: 2, total: 10 },
  { model: 'ПАЗ', inRoute: 5, inMaintenance: 1, available: 2, total: 8 },
  { model: 'НефАЗ', inRoute: 3, inMaintenance: 2, available: 1, total: 6 }
];

const demoBusModelData: BusModelData[] = [
  { model: 'ЛиАЗ', count: 10 },
  { model: 'ПАЗ', count: 8 },
  { model: 'НефАЗ', count: 6 }
];

const demoMaintenanceCostData: MaintenanceCostData[] = [
  { date: 'Январь', cost: 125000, maintenanceType: 'Плановый ремонт' },
  { date: 'Февраль', cost: 98000, maintenanceType: 'Внеплановый ремонт' },
  { date: 'Март', cost: 110000, maintenanceType: 'Плановый ремонт' },
  { date: 'Апрель', cost: 85000, maintenanceType: 'Плановый ремонт' },
  { date: 'Май', cost: 150000, maintenanceType: 'Внеплановый ремонт' },
  { date: 'Июнь', cost: 95000, maintenanceType: 'Плановый ремонт' }
];

const demoMaintenanceRequests: MaintenanceRequest[] = [
          {
            id: 1,
            busId: 1,
    bus: { licensePlate: 'A123BC', model: 'ЛиАЗ 5292' },
    problem: 'Проблема с тормозами',
    driverId: 2,
            driver: { fullName: 'Смирнов А.В.' },
            status: 'в работе',
    createdAt: '2023-05-15T00:00:00'
          },
          {
            id: 2,
            busId: 2,
    bus: { licensePlate: 'B456AP', model: 'ПАЗ 3204' },
    problem: 'Замена масла',
    driverId: 3,
            driver: { fullName: 'Иванов И.И.' },
            status: 'завершено',
    createdAt: '2023-05-14T00:00:00'
          },
          {
            id: 3,
            busId: 3,
    bus: { licensePlate: 'C789OK', model: 'НефАЗ 5299' },
    problem: 'Проверка двигателя',
    driverId: 5,
            driver: { fullName: 'Петров П.П.' },
            status: 'ожидание',
    createdAt: '2023-05-13T00:00:00'
  }
];

const DirectorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busStatusData, setBusStatusData] = useState<BusStatusByModel[]>(demoBusStatusByModel);
  const [busModelData, setBusModelData] = useState<BusModelData[]>(demoBusModelData);
  const [maintenanceCostData, setMaintenanceCostData] = useState<MaintenanceCostData[]>(demoMaintenanceCostData);
  const [recentMaintenanceRequests, setRecentMaintenanceRequests] = useState<MaintenanceRequest[]>(demoMaintenanceRequests);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBuses: 24,
    activeBuses: 14,
    totalDrivers: 15,
    activeDrivers: 12,
          pendingMaintenance: 5
        });
  const [busStats, setBusStats] = useState<BusStats>({
    totalBuses: 24,
    inUse: 14,
    maintenance: 5,
    available: 5
  });
  const [driverSchedule, setDriverSchedule] = useState<DriverScheduleItem[]>([
    {
      id: 1,
      driver: { id: 2, fullName: 'Смирнов А.В.' },
      bus: { id: 1, number: 'A123BC' },
      route: 'Маршрут №15',
      date: '2023-05-15',
      startTime: '08:00',
      endTime: '16:00',
      status: 'in_progress'
    },
    {
      id: 2,
      driver: { id: 2, fullName: 'Смирнов А.В.' },
      bus: { id: 1, number: 'A123BC' },
      route: 'Маршрут №15',
      date: '2023-05-16',
      startTime: '08:00',
      endTime: '16:00',
      status: 'scheduled'
    },
    {
      id: 3,
      driver: { id: 3, fullName: 'Иванов И.И.' },
      bus: { id: 2, number: 'B456AP' },
      route: 'Маршрут №22',
      date: '2023-05-15',
      startTime: '09:00',
      endTime: '17:00',
      status: 'in_progress'
    },
    {
      id: 4,
      driver: { id: 3, fullName: 'Иванов И.И.' },
      bus: { id: 2, number: 'B456AP' },
      route: 'Маршрут №22',
      date: '2023-05-16',
      startTime: '09:00',
      endTime: '17:00',
      status: 'scheduled'
    },
    {
      id: 5,
      driver: { id: 5, fullName: 'Петров П.П.' },
      bus: { id: 3, number: 'C789OK' },
      route: 'Маршрут №7',
      date: '2023-05-17',
      startTime: '10:00',
      endTime: '18:00',
      status: 'scheduled'
    }
  ]);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
        setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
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
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h5" gutterBottom>
        Добро пожаловать, {user?.fullName}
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
              <BusIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Всего автобусов
            </Typography>
            <Typography variant="h3" component="div">
              {busStats.totalBuses}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              В рейсе: {busStats.inUse}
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
              <PeopleIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Всего водителей
            </Typography>
            <Typography variant="h3" component="div">
              {stats.totalDrivers}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Активных: {stats.activeDrivers}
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
              Заявки на ремонт
            </Typography>
            <Typography variant="h3" component="div">
              {stats.pendingMaintenance}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Ожидают обработки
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
              bgcolor: '#f3e5f5',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
            onClick={() => navigate('/reports')}
          >
            <Box sx={{ position: 'absolute', top: -15, right: -15, opacity: 0.2 }}>
              <AssessmentIcon sx={{ fontSize: 100 }} />
            </Box>
            <Typography color="textSecondary" gutterBottom>
              Отчеты
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 'auto', mb: 1 }}>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                Просмотреть все отчеты
              </Typography>
              <ArrowForwardIcon sx={{ ml: 1, fontSize: 18 }} />
            </Box>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <BusStatusChart 
            data={busStatusData} 
            title="Статус автобусов по моделям" 
            height={300} 
          />
        </Grid>
        
        <Grid item xs={12} md={4}>
          <BusModelPieChart 
            data={busModelData} 
            title="Распределение моделей автобусов" 
            height={300} 
          />
        </Grid>
        
        <Grid item xs={12}>
          <MaintenanceCostChart 
            data={maintenanceCostData} 
            title="Расходы на техническое обслуживание за последние 6 месяцев" 
            height={300} 
            showMaintenanceType={true}
          />
        </Grid>
        
        {/* Recent Maintenance Requests */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Последние заявки на ремонт
              </Typography>
              <Button 
                variant="text" 
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/maintenance')}
              >
                Все заявки
              </Button>
            </Box>
            
            <Divider sx={{ mb: 2 }} />
            
            <List>
              {recentMaintenanceRequests.map((request) => (
                <React.Fragment key={request.id}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1">
                          {request.bus.model} ({request.bus.licensePlate})
                        </Typography>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" component="span">
                            {request.problem}
                          </Typography>
                          <br />
                          <Typography variant="caption" color="textSecondary">
                            Водитель: {request.driver.fullName} • {new Date(request.createdAt).toLocaleDateString('ru-RU')}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      {getStatusChip(request.status)}
                    </ListItemSecondaryAction>
                  </ListItem>
                  <Divider variant="inset" component="li" />
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Bus Status Chart */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Состояние автобусов
        </Typography>
        <Box sx={{ height: 250, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {/* Simple SVG chart */}
          <svg width="400" height="200" viewBox="0 0 400 200">
            <circle cx="200" cy="100" r="80" fill="none" stroke="#e0e0e0" strokeWidth="30" />
            <circle cx="200" cy="100" r="80" fill="none" stroke="#4caf50" strokeWidth="30" strokeDasharray="251.2" strokeDashoffset="0" />
            <circle cx="200" cy="100" r="80" fill="none" stroke="#ff9800" strokeWidth="30" strokeDasharray="125.6" strokeDashoffset="-251.2" />
            <circle cx="200" cy="100" r="80" fill="none" stroke="#2196f3" strokeWidth="30" strokeDasharray="125.6" strokeDashoffset="-376.8" />
            <circle cx="200" cy="100" r="40" fill="white" />
          </svg>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#4caf50', mr: 1 }} />
            <Typography variant="body2">В рейсе</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#ff9800', mr: 1 }} />
            <Typography variant="body2">В ремонте</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#2196f3', mr: 1 }} />
            <Typography variant="body2">Свободны</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Driver Schedule */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Расписание водителей на сегодня
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Водитель</TableCell>
                <TableCell>Автобус</TableCell>
                <TableCell>Маршрут</TableCell>
                <TableCell>Начало</TableCell>
                <TableCell>Окончание</TableCell>
                <TableCell>Статус</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {driverSchedule.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.driver.fullName}</TableCell>
                  <TableCell>{item.bus.number}</TableCell>
                  <TableCell>{item.route}</TableCell>
                  <TableCell>{item.startTime}</TableCell>
                  <TableCell>{item.endTime}</TableCell>
                  <TableCell>
                    <Chip 
                      label={
                        item.status === 'in_progress' ? 'В пути' : 
                        item.status === 'scheduled' ? 'Запланировано' : 
                        item.status === 'completed' ? 'Завершено' : 
                        'Ожидание'
                      } 
                      color={
                        item.status === 'in_progress' ? 'success' : 
                        item.status === 'scheduled' ? 'primary' : 
                        item.status === 'completed' ? 'default' : 
                        'warning'
                      }
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
            Полное расписание
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default DirectorDashboard; 