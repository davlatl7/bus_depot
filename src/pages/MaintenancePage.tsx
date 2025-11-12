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
  InputLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { maintenanceRequestApi, busApi, userApi } from '../services/api';

interface MaintenanceRequest {
  id: number;
  busId: number;
  bus: {
    licensePlate: string;
  };
  problem: string;
  driverId: number;
  driver: {
    fullName: string;
  };
  mechanicId: number | null;
  mechanic: {
    fullName: string;
  } | null;
  status: string;
  createdAt: string;
}

interface Bus {
  id: number;
  licensePlate: string;
  driver?: {
    fullName: string;
  };
  driverId?: number;
}

interface User {
  id: number;
  fullName: string;
}

const MaintenancePage: React.FC = () => {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<MaintenanceRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [busFilter, setBusFilter] = useState('all');
  const [mechanicFilter, setMechanicFilter] = useState('all');
  const [buses, setBuses] = useState<Bus[]>([]);
  const [mechanics, setMechanics] = useState<User[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [requestsResponse, busesResponse, mechanicsResponse] = await Promise.all([
          maintenanceRequestApi.getAll(),
          busApi.getAll(),
          userApi.getMechanics()
        ]);
        
        setRequests(requestsResponse.data as MaintenanceRequest[]);
        setFilteredRequests(requestsResponse.data as MaintenanceRequest[]);
        setBuses(busesResponse.data as Bus[]);
        setMechanics(mechanicsResponse.data as User[]);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [statusFilter, busFilter, mechanicFilter, requests]);

  const filterRequests = () => {
    let filtered = [...requests];
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }
    
    if (busFilter !== 'all') {
      filtered = filtered.filter(request => request.busId === parseInt(busFilter));
    }
    
    if (mechanicFilter !== 'all') {
      if (mechanicFilter === 'unassigned') {
        filtered = filtered.filter(request => !request.mechanicId);
      } else {
        filtered = filtered.filter(request => request.mechanicId === parseInt(mechanicFilter));
      }
    }
    
    setFilteredRequests(filtered);
  };

  const handleStatusChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
  };

  const handleBusChange = (event: SelectChangeEvent) => {
    setBusFilter(event.target.value);
  };

  const handleMechanicChange = (event: SelectChangeEvent) => {
    setMechanicFilter(event.target.value);
  };

  const handleAddRequest = () => {
    setCurrentRequest(null);
    setOpenDialog(true);
  };

  const handleViewRequest = (request: MaintenanceRequest) => {
    setCurrentRequest(request);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSaveRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const requestData = {
      busId: parseInt(formData.get('busId') as string),
      problem: formData.get('problem') as string,
      driverId: parseInt(formData.get('driverId') as string),
      mechanicId: formData.get('mechanicId') ? parseInt(formData.get('mechanicId') as string) : null,
      status: formData.get('status') as string,
    };
    
    try {
      if (currentRequest) {
        const response = await maintenanceRequestApi.update(currentRequest.id, requestData);
        setRequests(requests.map(req => req.id === currentRequest.id ? response.data as MaintenanceRequest : req));
      } else {
        const response = await maintenanceRequestApi.create(requestData);
        setRequests([...requests, response.data as MaintenanceRequest]);
      }
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving maintenance request:', error);
    }
  };

  const getStatusChip = (status: string) => {
    let color = '';
    let label = status;
    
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
        label={label} 
        sx={{ 
          bgcolor: color,
          color: '#000',
          fontWeight: 500,
          borderRadius: '4px',
          minWidth: '80px',
          justifyContent: 'center'
        }} 
      />
    );
  };

  if (loading) {
    return <Typography>Загрузка...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Заявки на ремонт
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={handleAddRequest}
          sx={{ bgcolor: '#3f51b5' }}
        >
          Добавить заявку
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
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
              <MenuItem value="в работе">В работе</MenuItem>
              <MenuItem value="завершено">Завершено</MenuItem>
              <MenuItem value="ожидание">Ожидание</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="bus-filter-label">Автобус</InputLabel>
            <Select
              labelId="bus-filter-label"
              id="bus-filter"
              value={busFilter}
              label="Автобус"
              onChange={handleBusChange}
            >
              <MenuItem value="all">Все автобусы</MenuItem>
              {buses && buses.map(bus => (
                <MenuItem key={bus.id} value={bus.id.toString()}>{bus.licensePlate}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="mechanic-filter-label">Мастер</InputLabel>
            <Select
              labelId="mechanic-filter-label"
              id="mechanic-filter"
              value={mechanicFilter}
              label="Мастер"
              onChange={handleMechanicChange}
            >
              <MenuItem value="all">Все мастера</MenuItem>
              <MenuItem value="unassigned">Не назначено</MenuItem>
              {mechanics && mechanics.map(mechanic => (
                <MenuItem key={mechanic.id} value={mechanic.id.toString()}>{mechanic.fullName}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Автобус</TableCell>
              <TableCell>Проблема</TableCell>
              <TableCell>Водитель</TableCell>
              <TableCell>Мастер</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell>Дата создания</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRequests && filteredRequests.length > 0 ? (
              filteredRequests.map(request => (
                <TableRow key={request.id}>
                  <TableCell>{request.id}</TableCell>
                  <TableCell>{request.bus?.licensePlate || 'Н/Д'}</TableCell>
                  <TableCell>{request.problem}</TableCell>
                  <TableCell>{request.driver?.fullName || 'Н/Д'}</TableCell>
                  <TableCell>{request.mechanic?.fullName || 'Не назначен'}</TableCell>
                  <TableCell>{getStatusChip(request.status)}</TableCell>
                  <TableCell>{request.createdAt}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => handleViewRequest(request)}
                      sx={{ color: '#3f51b5' }}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Нет доступных заявок
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {currentRequest ? 'Редактировать заявку' : 'Новая заявка'}
        </DialogTitle>
        <form onSubmit={handleSaveRequest}>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Заполните все поля для {currentRequest ? 'обновления' : 'создания'} заявки.
            </DialogContentText>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="bus-label">Автобус</InputLabel>
                <Select
                  labelId="bus-label"
                  name="busId"
                  label="Автобус"
                  defaultValue={currentRequest?.busId.toString() || ''}
                  required
                >
                  {buses && buses.map(bus => (
                    <MenuItem key={bus.id} value={bus.id.toString()}>{bus.licensePlate}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="driver-label">Водитель</InputLabel>
                <Select
                  labelId="driver-label"
                  name="driverId"
                  label="Водитель"
                  defaultValue={currentRequest?.driverId.toString() || ''}
                  required
                >
                  {buses && buses.map(bus => bus.driverId && (
                    <MenuItem key={`driver-${bus.driverId}`} value={bus.driverId.toString() || ''}>
                      {bus.driver?.fullName || `Водитель ID: ${bus.driverId}`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Проблема"
                name="problem"
                multiline
                rows={4}
                defaultValue={currentRequest?.problem || ''}
                required
                fullWidth
              />

              <Box>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel id="mechanic-label">Мастер</InputLabel>
                  <Select
                    labelId="mechanic-label"
                    name="mechanicId"
                    label="Мастер"
                    defaultValue={currentRequest?.mechanicId?.toString() || ''}
                  >
                    <MenuItem value="">Не назначен</MenuItem>
                    {mechanics && mechanics.map(mechanic => (
                      <MenuItem key={mechanic.id} value={mechanic.id.toString()}>
                        {mechanic.fullName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel id="status-label">Статус</InputLabel>
                  <Select
                    labelId="status-label"
                    name="status"
                    label="Статус"
                    defaultValue={currentRequest?.status || 'ожидание'}
                    required
                  >
                    <MenuItem value="ожидание">Ожидание</MenuItem>
                    <MenuItem value="в работе">В работе</MenuItem>
                    <MenuItem value="завершено">Завершено</MenuItem>
                  </Select>
                </FormControl>
              </Box>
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

export default MaintenancePage; 