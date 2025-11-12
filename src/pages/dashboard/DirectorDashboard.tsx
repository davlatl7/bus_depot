import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import '../../styles/dashboard.css';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import { Container, Typography, Box, Paper, Grid } from '@mui/material';

ChartJS.register(ArcElement, Tooltip, Legend);

interface BusStatus {
  total: number;
  inRoute: number;
  inMaintenance: number;
  available: number;
}

interface MaintenanceRequest {
  id: string;
  busId: string;
  problem: string;
  status: string;
  date: string;
}

interface DriverSchedule {
  driver: string;
  bus: string;
  route: string;
  startTime: string;
  endTime: string;
  status: string;
}

const DirectorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [busStatus, setBusStatus] = useState<BusStatus>({
    total: 24,
    inRoute: 14,
    inMaintenance: 5,
    available: 5
  });
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([
    { id: '1', busId: 'A123BC', problem: 'Проблема с тормозами', status: 'В работе', date: '15.05.2023' },
    { id: '2', busId: 'B456AP', problem: 'Замена масла', status: 'Завершено', date: '14.05.2023' },
    { id: '3', busId: 'C789OK', problem: 'Проверка двигателя', status: 'Ожидание', date: '13.05.2023' }
  ]);
  const [driverSchedules, setDriverSchedules] = useState<DriverSchedule[]>([
    { driver: 'Смирнов А.В.', bus: 'A123BC', route: 'Маршрут №15', startTime: '08:00', endTime: '16:00', status: 'В пути' },
    { driver: 'Иванов И.И.', bus: 'B456AP', route: 'Маршрут №22', startTime: '09:00', endTime: '17:00', status: 'В пути' },
    { driver: 'Петров П.П.', bus: 'C789OK', route: 'Маршрут №7', startTime: '10:00', endTime: '18:00', status: 'Ожидание' },
    { driver: 'Сидоров С.С.', bus: 'E234TP', route: 'Маршрут №42', startTime: '12:00', endTime: '20:00', status: 'Ожидание' }
  ]);

  const chartData = {
    labels: ['В рейсе', 'В ремонте', 'Свободны'],
    datasets: [
      {
        data: [busStatus.inRoute, busStatus.inMaintenance, busStatus.available],
        backgroundColor: [
          '#4CAF50',  // зеленый для "В рейсе"
          '#FF9800',  // оранжевый для "В ремонте"
          '#2196F3',  // синий для "Свободны"
        ],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    cutout: '60%',
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  // Имитация загрузки данных с сервера
  useEffect(() => {
    // Здесь будут API запросы к бэкенду
  }, []);

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" gutterBottom>
        Добро пожаловать, {user?.fullName || 'Иван Петрович'}
      </Typography>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 150 }}>
            <Typography color="textSecondary" gutterBottom>
              Всего автобусов
            </Typography>
            <Typography component="p" variant="h4">
              {busStatus.total}
            </Typography>
            <Typography color="textSecondary" sx={{ flex: 1, pt: 1 }}>
              +2 с прошлого месяца
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 150 }}>
            <Typography color="textSecondary" gutterBottom>
              В рейсе
            </Typography>
            <Typography component="p" variant="h4">
              {busStatus.inRoute}
            </Typography>
            <Typography color="textSecondary" sx={{ flex: 1, pt: 1 }}>
              +3 с вчерашнего дня
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 150 }}>
            <Typography color="textSecondary" gutterBottom>
              В ремонте
            </Typography>
            <Typography component="p" variant="h4">
              {busStatus.inMaintenance}
            </Typography>
            <Typography color="textSecondary" sx={{ flex: 1, pt: 1 }}>
              -2 с прошлой недели
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 150 }}>
            <Typography color="textSecondary" gutterBottom>
              Свободны
            </Typography>
            <Typography component="p" variant="h4">
              {busStatus.available}
            </Typography>
            <Typography color="textSecondary" sx={{ flex: 1, pt: 1 }}>
              -1 с вчерашнего дня
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Состояние автобусов
            </Typography>
            <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
              <Doughnut data={chartData} options={chartOptions} />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                <Box sx={{ width: 16, height: 16, bgcolor: '#4CAF50', mr: 1 }} />
                <Typography variant="body2">В рейсе</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                <Box sx={{ width: 16, height: 16, bgcolor: '#FF9800', mr: 1 }} />
                <Typography variant="body2">В ремонте</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ width: 16, height: 16, bgcolor: '#2196F3', mr: 1 }} />
                <Typography variant="body2">Свободны</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Последние заявки на ремонт
            </Typography>
            {maintenanceRequests.map((request) => (
              <Box key={request.id} sx={{ mb: 2, pb: 2, borderBottom: '1px solid #eee' }}>
                <Typography variant="subtitle1">{request.busId}</Typography>
                <Typography variant="body2">{request.problem}</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="caption" color="textSecondary">{request.date}</Typography>
                  <Box sx={{ 
                    px: 1, 
                    py: 0.5, 
                    borderRadius: 1, 
                    bgcolor: request.status === 'В работе' ? '#ffd54f' : 
                             request.status === 'Завершено' ? '#81c784' : '#e57373',
                    fontSize: '0.75rem'
                  }}>
                    {request.status}
                  </Box>
                </Box>
              </Box>
            ))}
            <Box sx={{ mt: 'auto', textAlign: 'right' }}>
              <Link to="/maintenance" style={{ color: '#3f51b5', textDecoration: 'none' }}>
                Все заявки
              </Link>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Расписание водителей на сегодня
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Водитель</th>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Автобус</th>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Маршрут</th>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Начало</th>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Окончание</th>
                    <th style={{ textAlign: 'left', padding: '8px 16px', borderBottom: '1px solid #eee' }}>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {driverSchedules.map((schedule, index) => (
                    <tr key={index}>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>{schedule.driver}</td>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>{schedule.bus}</td>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>{schedule.route}</td>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>{schedule.startTime}</td>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>{schedule.endTime}</td>
                      <td style={{ padding: '8px 16px', borderBottom: '1px solid #eee' }}>
                        <Box sx={{ 
                          display: 'inline-block',
                          px: 1, 
                          py: 0.5, 
                          borderRadius: 1, 
                          bgcolor: schedule.status === 'В пути' ? '#ffd54f' : 
                                  schedule.status === 'Завершено' ? '#81c784' : '#e57373',
                          fontSize: '0.75rem'
                        }}>
                          {schedule.status}
                        </Box>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
            <Box sx={{ mt: 2, textAlign: 'right' }}>
              <Link to="/schedule" style={{ color: '#3f51b5', textDecoration: 'none' }}>
                Полное расписание
              </Link>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DirectorDashboard; 