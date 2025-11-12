import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Grid, 
  List, 
  ListItem, 
  ListItemText, 
  Divider, 
  Paper, 
  Button,
  CircularProgress,
  Chip
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { driverService } from '../../services/api';
import { Bus, DriverSchedule } from '../../types/models';
import DashboardNav from '../../components/DashboardNav';

// Types based on backend models
interface Schedule {
  id: number;
  driver_id: number;
  bus_id: number;
  day: string;
  time: string;
  bus: Bus;
}

interface StatusChipProps {
  label: string;
  status: string;
  size?: 'small' | 'medium';
}

const StatusChip = styled((props: StatusChipProps) => {
  const { status, ...other } = props;
  return <Chip {...other} />;
})<StatusChipProps>(({ theme, status }) => ({
  backgroundColor: 
    status === 'available' ? theme.palette.success.light :
    status === 'maintenance' ? theme.palette.warning.light :
    status === 'in_route' ? theme.palette.info.light :
    status === 'completed' ? theme.palette.success.light :
    status === 'planned' ? theme.palette.primary.light :
    status === 'ongoing' ? theme.palette.warning.light :
    theme.palette.grey[500],
  color: theme.palette.getContrastText(
    status === 'available' ? theme.palette.success.light :
    status === 'maintenance' ? theme.palette.warning.light :
    status === 'in_route' ? theme.palette.info.light :
    status === 'completed' ? theme.palette.success.light :
    status === 'planned' ? theme.palette.primary.light :
    status === 'ongoing' ? theme.palette.warning.light :
    theme.palette.grey[500]
  ),
}));

const DriverDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentBus, setCurrentBus] = useState<Bus | null>(null);

  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        setLoading(true);
        
        // Получаем только текущий автобус
        const bus = await driverService.getAssignedBus();
        setCurrentBus(bus);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching driver data:', err);
        setError('Не удалось загрузить данные. Пожалуйста, попробуйте позже.');
        setLoading(false);
      }
    };

    fetchDriverData();
  }, []);

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Функция для преобразования статуса автобуса в понятный текст
  const getBusStatusLabel = (status: string): string => {
    switch (status) {
      case 'available':
        return 'Свободен';
      case 'maintenance':
        return 'На обслуживании';
      case 'in_route':
        return 'В рейсе';
      default:
        return String(status);
    }
  };

  if (loading) {
    return (
      <>
        <DashboardNav title="Панель водителя" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <CircularProgress />
        </Box>
      </>
    );
  }

  if (error) {
    return (
      <>
        <DashboardNav title="Панель водителя" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <Typography color="error">{error}</Typography>
        </Box>
      </>
    );
  }

  return (
    <>
      <DashboardNav title="Панель водителя" />
      <Container maxWidth="lg">
        <Box my={4}>
          <Typography variant="h4" component="h1" gutterBottom>
            Панель водителя
          </Typography>

          <Grid container spacing={3}>
            {/* Current Bus Information */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Текущий автобус
                  </Typography>
                  {currentBus ? (
                    <>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="body1">
                          <strong>Модель:</strong> {currentBus.model}
                        </Typography>
                        <StatusChip 
                          label={getBusStatusLabel(currentBus.status)}
                          status={currentBus.status}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body1" gutterBottom>
                        <strong>Номер:</strong> {currentBus.licensePlate}
                      </Typography>
                    </>
                  ) : (
                    <Typography>Автобус не назначен</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Weekly Schedule */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Расписание на неделю
                </Typography>
                {/* schedule.length > 0 ? (
                  <Grid container spacing={2}>
                    {['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'].map((day) => {
                      const daySchedule = schedule.filter(s => 
                        s.day.toLowerCase() === day.toLowerCase() || 
                        s.day.toLowerCase() === day.slice(0, 3).toLowerCase()
                      );
                      
                      return (
                        <Grid item xs={12} sm={6} md={3} key={day}>
                          <Card variant="outlined">
                            <CardContent>
                              <Typography variant="subtitle1" gutterBottom>
                                {day}
                              </Typography>
                              {daySchedule.length > 0 ? (
                                <List dense>
                                  {daySchedule.map((item) => (
                                    <ListItem key={item.id} disablePadding>
                                      <ListItemText
                                        primary={`${item.time} - Автобус ${item.bus?.number || 'Н/Д'}`}
                                      />
                                    </ListItem>
                                  ))}
                                </List>
                              ) : (
                                <Typography variant="body2" color="textSecondary">
                                  Выходной
                                </Typography>
                              )}
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                ) : (
                  <Typography>Расписание не найдено</Typography>
                ) */}
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </>
  );
};

export default DriverDashboard; 