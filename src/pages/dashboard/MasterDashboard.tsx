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
  Paper,
  Button,
  Divider,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField
} from '@mui/material';
import DashboardNav from '../../components/DashboardNav';
import { styled } from '@mui/material/styles';
import api, { maintenanceRequestApi } from '../../services/api';
import { MaintenanceRequest } from '../../types/models';

// Интерфейсы для данных
interface Bus {
  id: number;
  model: string;
  number: string;
  status: string;
}

// Локальный интерфейс для запросов на обслуживание с учетом формата API
interface MaintRequest {
  id: number;
  bus_id: number;
  issue: string;
  problem: string;
  status: string;
  created_at: string;
  bus?: Bus;
}

interface MaintenanceReport {
  id: number;
  bus_id: number;
  report: string;
  created_at: string;
}

// Styled компоненты
const StatusButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'status'
})<{ status: string }>(({ theme, status }) => ({
  backgroundColor: 
    status === 'pending' ? theme.palette.warning.main :
    status === 'completed' ? theme.palette.success.main :
    theme.palette.info.main,
  color: '#fff',
  '&:hover': {
    backgroundColor: 
      status === 'pending' ? theme.palette.warning.dark :
      status === 'completed' ? theme.palette.success.dark :
      theme.palette.info.dark,
  }
}));

const MasterDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintRequest[]>([]);
  const [completedMaintenance, setCompletedMaintenance] = useState<MaintRequest[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<MaintRequest | null>(null);
  const [reportText, setReportText] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const response = await api.get('/api/maintenance/requests');
        let allRequests: MaintRequest[] = [];
        
        if (response.data) {
          if (Array.isArray(response.data)) {
            allRequests = response.data;
          } else if (typeof response.data === 'object') {
            // Если ответ - объект, попробуем преобразовать его в массив
            const dataArray = Object.values(response.data);
            if (Array.isArray(dataArray) && dataArray.length > 0) {
              allRequests = dataArray;
            } else {
              console.warn('API response is not an array or convertible object:', response.data);
              allRequests = [];
            }
          } else {
            console.warn('API response is not an array:', response.data);
            allRequests = [];
          }
        }
        
        setMaintenanceRequests(allRequests.filter(req => req.status === 'pending'));
        setCompletedMaintenance(allRequests.filter(req => req.status === 'completed'));
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching maintenance requests:', err);
        setError('Не удалось загрузить данные. Пожалуйста, попробуйте позже.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCompleteRequest = (request: MaintRequest) => {
    setSelectedRequest(request);
    setReportText('');
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedRequest(null);
  };

  const handleSubmitReport = async () => {
    if (!selectedRequest || !reportText.trim()) return;
    
    try {
      // Отправляем отчет
      await api.post('/api/maintenance/report', {
        bus_id: selectedRequest.bus_id,
        report: reportText
      });
      
      // Обновляем статус заявки
      await api.patch(`/api/maintenance/request/${selectedRequest.id}`, {
        status: 'completed'
      });
      
      // Обновляем списки
      const updatedRequest = { ...selectedRequest, status: 'completed' as 'completed' };
      setMaintenanceRequests(prev => prev.filter(req => req.id !== selectedRequest.id));
      setCompletedMaintenance(prev => [updatedRequest, ...prev]);
      
      // Закрываем диалог
      handleDialogClose();
      
    } catch (err) {
      console.error('Error completing maintenance request:', err);
      setError('Произошла ошибка при выполнении запроса');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <>
        <DashboardNav title="Панель мастера" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <CircularProgress />
        </Box>
      </>
    );
  }

  if (error) {
    return (
      <>
        <DashboardNav title="Панель мастера" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <Typography color="error">{error}</Typography>
        </Box>
      </>
    );
  }

  return (
    <>
      <DashboardNav title="Панель мастера" />
      <Container maxWidth="lg">
        <Box my={4}>
          <Typography variant="h4" component="h1" gutterBottom>
            Панель мастера
          </Typography>

          {/* Активные запросы на техобслуживание */}
          <Paper sx={{ mb: 4 }}>
            <Box p={2} bgcolor="primary.main" color="primary.contrastText">
              <Typography variant="h6">
                Активные запросы на техобслуживание
              </Typography>
            </Box>
            
            {maintenanceRequests.length > 0 ? (
              <List>
                {maintenanceRequests.map((request) => (
                  <React.Fragment key={request.id}>
                    <ListItem alignItems="flex-start">
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="subtitle1">
                              Автобус #{request.bus_id}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography component="span" variant="body2" color="textPrimary">
                              Проблема: {request.problem}
                            </Typography>
                            <br />
                            <Typography variant="body2" color="textSecondary">
                              Создан: {formatDate(request.created_at)}
                            </Typography>
                          </>
                        }
                      />
                      <Box display="flex" alignItems="center">
                        <Button 
                          variant="contained" 
                          color="primary"
                          onClick={() => handleCompleteRequest(request)}
                        >
                          Выполнено
                        </Button>
                      </Box>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box p={3} textAlign="center">
                <Typography color="textSecondary">
                  Нет активных запросов на техобслуживание
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Завершенные запросы */}
          <Paper>
            <Box p={2} bgcolor="success.main" color="success.contrastText">
              <Typography variant="h6">
                Завершенные запросы
              </Typography>
            </Box>
            
            {completedMaintenance.length > 0 ? (
              <List>
                {completedMaintenance.map((request) => (
                  <React.Fragment key={request.id}>
                    <ListItem alignItems="flex-start">
                      <ListItemText
                        primary={
                          <Typography variant="subtitle1">
                            Автобус #{request.bus_id}
                          </Typography>
                        }
                        secondary={
                          <>
                            <Typography component="span" variant="body2" color="textPrimary">
                              Проблема: {request.problem}
                            </Typography>
                            <br />
                            <Typography variant="body2" color="textSecondary">
                              Завершен: {formatDate(request.created_at)}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box p={3} textAlign="center">
                <Typography color="textSecondary">
                  Нет завершенных запросов
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Диалог для добавления отчета */}
          <Dialog open={dialogOpen} onClose={handleDialogClose}>
            <DialogTitle>Завершение заявки</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Добавьте отчет о выполненном обслуживании
              </DialogContentText>
              <TextField
                autoFocus
                margin="dense"
                id="report"
                label="Отчет"
                type="text"
                fullWidth
                multiline
                rows={4}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDialogClose} color="primary">
                Отмена
              </Button>
              <Button onClick={handleSubmitReport} color="primary" variant="contained">
                Отправить
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Container>
    </>
  );
};

export default MasterDashboard; 