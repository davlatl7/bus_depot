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
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DirectionsCar as CarIcon
} from '@mui/icons-material';
import { busApi, userApi } from '../services/api';
import { Bus as BaseBus } from '../types/models';

// Расширяем интерфейс Bus из models.ts для наших потребностей
interface Bus extends BaseBus {
  driver?: User | null;
  mechanic?: User | null;
  model1?: string;
  ID?: number;
}

interface User {
  id?: number;
  ID?: number;
  fullName?: string;
  name?: string;
  role: string;
}

const BusesPage: React.FC = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [filteredBuses, setFilteredBuses] = useState<Bus[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [modelFilter, setModelFilter] = useState('all');
  const [driverFilter, setDriverFilter] = useState('all');
  const [mechanicFilter, setMechanicFilter] = useState('all');
  const [drivers, setDrivers] = useState<User[]>([]);
  const [mechanics, setMechanics] = useState<User[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentBus, setCurrentBus] = useState<Bus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [busesResponse, driversResponse, mechanicsResponse] = await Promise.all([
          busApi.getAll(),
          userApi.getDrivers(),
          userApi.getMechanics()
        ]);
        
        // Убедимся, что данные имеют правильный формат
        const busesData = Array.isArray(busesResponse) ? busesResponse : [];
        const driversData = Array.isArray(driversResponse.data) ? driversResponse.data : [];
        const mechanicsData = Array.isArray(mechanicsResponse.data) ? mechanicsResponse.data : [];
        
        console.log('Buses data:', busesData);
        console.log('Drivers data:', driversResponse.data);
        console.log('Mechanics data:', mechanicsResponse.data);
        
        // Фильтруем, чтобы в списках были только пользователи с соответствующими ролями
        const onlyDrivers = driversData.filter(user => user.role === 'driver');
        const onlyMechanics = mechanicsData.filter(user => user.role === 'mechanic');
        
        console.log('Filtered drivers:', onlyDrivers);
        console.log('Filtered mechanics:', onlyMechanics);
        
        // Обогащаем данные автобусов информацией о водителях и мастерах
        const enrichedBuses = await Promise.all(
          busesData.map(async (bus: Bus) => {
            return await enrichBusWithUserData(bus);
          })
        );
        
        console.log('Enriched buses:', enrichedBuses);
        
        setBuses(enrichedBuses);
        setFilteredBuses(enrichedBuses);
        
        // Extract unique models
        const uniqueModels = Array.from(new Set(enrichedBuses.map((bus) => bus.model).filter(Boolean)));
        setModels(uniqueModels);
        
        setDrivers(onlyDrivers);
        setMechanics(onlyMechanics);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    filterBuses();
  }, [statusFilter, modelFilter, driverFilter, mechanicFilter, buses]);

  const filterBuses = () => {
    let filtered = [...buses];
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(bus => bus.status === statusFilter);
    }
    
    if (modelFilter !== 'all') {
      filtered = filtered.filter(bus => bus.model === modelFilter);
    }
    
    if (driverFilter !== 'all') {
      filtered = filtered.filter(bus => 
        bus.driverId !== null && bus.driverId !== undefined && 
        bus.driverId.toString() === driverFilter
      );
    }
    
    if (mechanicFilter !== 'all') {
      filtered = filtered.filter(bus => 
        bus.mechanicId !== null && bus.mechanicId !== undefined && 
        bus.mechanicId.toString() === mechanicFilter
      );
    }
    
    setFilteredBuses(filtered);
  };

  const handleStatusChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
  };

  const handleModelChange = (event: SelectChangeEvent) => {
    setModelFilter(event.target.value);
  };

  const handleDriverChange = (event: SelectChangeEvent) => {
    setDriverFilter(event.target.value);
  };

  const handleMechanicChange = (event: SelectChangeEvent) => {
    setMechanicFilter(event.target.value);
  };

  const handleAddBus = () => {
    setCurrentBus(null);
    setOpenDialog(true);
  };

  const handleEditBus = (bus: Bus) => {
    console.log('Trying to edit bus:', JSON.stringify(bus, null, 2));
    
    // Проверяем, есть ли ID в объекте bus или в свойстве ID
    const busId = bus?.id || bus?.ID;
    
    if (!busId) {
      console.error('Cannot edit bus: Invalid bus or bus ID is missing', bus);
      return;
    }
    
    console.log('Editing bus with ID:', busId);
    
    // Создаем копию автобуса с правильным ID
    const busWithCorrectId = { ...bus, id: busId };
    setCurrentBus(busWithCorrectId);
    setOpenDialog(true);
  };

  const handleDeleteBus = async (id: number | undefined) => {
    console.log('Trying to delete bus with ID:', id);
    
    if (id === undefined || id === null) {
      console.error('Cannot delete bus: Invalid ID', id);
      return;
    }
    
    if (window.confirm('Вы уверены, что хотите удалить этот автобус?')) {
      try {
        console.log('Deleting bus with ID:', id);
        await busApi.delete(id);
        setBuses(buses.filter(bus => {
          const busId = bus.id || bus.ID;
          return busId !== id;
        }));
      } catch (error) {
        console.error('Error deleting bus:', error);
      }
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSaveBus = async (event: React.FormEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const driverId = formData.get('driverId') as string;
    const mechanicId = formData.get('mechanicId') as string;
    
    // Преобразуем ID в числа или undefined (не null для совместимости с API)
    const driverIdNum = driverId && driverId !== '' ? parseInt(driverId) : undefined;
    const mechanicIdNum = mechanicId && mechanicId !== '' ? parseInt(mechanicId) : undefined;
    
    // Находим выбранного водителя и мастера в списках
    const selectedDriver = driverIdNum ? drivers.find(d => (d.id || d.ID) === driverIdNum) : null;
    const selectedMechanic = mechanicIdNum ? mechanics.find(m => (m.id || m.ID) === mechanicIdNum) : null;
    
    console.log('Selected driver:', selectedDriver);
    console.log('Selected mechanic:', selectedMechanic);
    
    // Подготовка данных для сохранения
    const busData: Partial<BaseBus> = {
      licensePlate: formData.get('licensePlate') as string,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      status: formData.get('status') as any, // Преобразуем строковый статус в тип из models
      driverId: driverIdNum,
      mechanicId: mechanicIdNum
    };
    
    console.log('Saving bus data:', busData);
    
    try {
      if (currentBus) {
        // Получаем ID автобуса (может быть в id или ID)
        const busId = currentBus.id || currentBus.ID;
        
        if (!busId) {
          console.error('Cannot update bus: Invalid ID');
          return;
        }
        
        // Обновляем автобус
        console.log('Updating bus with ID:', busId);
        const response = await busApi.update(busId, busData);
        
        // Ensure response.data is not an empty object and has the correct type
        const updatedBusData = (response?.data || {}) as Partial<Bus>;
        
        // Создаем объект bus из ответа API с обязательными полями и значениями по умолчанию
        const updatedBus: Bus = {
          ...updatedBusData as object,
          id: busId,
          licensePlate: (updatedBusData as any).licensePlate || busData.licensePlate || '',
          model: (updatedBusData as any).model || busData.model || '',
          year: (updatedBusData as any).year || busData.year || 0,
          status: (updatedBusData as any).status || busData.status || 'свободен'
        };
        
        // Добавляем информацию о водителе и мастере (может быть не в API-ответе)
        const enrichedBus = await enrichBusWithUserData({
          ...updatedBus,
          driver: selectedDriver || null,
          mechanic: selectedMechanic || null
        });
        
        // Обновляем список автобусов
        setBuses(buses.map(bus => {
          // Определяем ID автобуса в списке (может быть в id или ID)
          const existingBusId = bus.id || bus.ID;
          return existingBusId === busId ? enrichedBus : bus;
        }));
      } else {
        // Создаем новый автобус
        console.log('Creating new bus');
        const response = await busApi.create(busData);
        
        // Ensure response.data is not an empty object and has the correct type
        const newBusData = (response?.data || {}) as Partial<Bus>;
        
        // Создаем объект bus из ответа API с обязательными полями и значениями по умолчанию
        const newBus: Bus = {
          ...newBusData as object,
          id: (newBusData as any).id || 0,
          licensePlate: (newBusData as any).licensePlate || busData.licensePlate || '',
          model: (newBusData as any).model || busData.model || '',
          year: (newBusData as any).year || busData.year || 0,
          status: (newBusData as any).status || busData.status || 'свободен'
        };
        
        // Добавляем информацию о водителе и мастере (может быть не в API-ответе)
        const enrichedBus = await enrichBusWithUserData({
          ...newBus,
          driver: selectedDriver || null,
          mechanic: selectedMechanic || null
        });
        
        // Добавляем новый автобус в список
        setBuses([...buses, enrichedBus]);
      }
      
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving bus:', error);
    }
  };
  
  // Функция для дополнения данных автобуса информацией о водителе и мастере
  const enrichBusWithUserData = async (bus: Bus): Promise<Bus> => {
    let enrichedBus = { ...bus };
    
    // Если у автобуса есть ID водителя, устанавливаем базовую информацию
    if (bus.driverId) {
      enrichedBus.driver = {
        id: bus.driverId,
        fullName: bus.driver?.fullName || '',
        role: 'driver'
      };
    } else {
      enrichedBus.driver = null;
    }
    
    // Если у автобуса есть ID мастера, устанавливаем базовую информацию
    if (bus.mechanicId) {
      enrichedBus.mechanic = {
        id: bus.mechanicId,
        fullName: bus.mechanic?.fullName || '',
        role: 'mechanic'
      };
    } else {
      enrichedBus.mechanic = null;
    }
    
    return enrichedBus;
  };

  const getStatusChip = (status: string) => {
    let color = '';
    switch (status) {
      case 'в рейсе':
        color = '#81C784';
        break;
      case 'в ремонте':
        color = '#FFB74D';
        break;
      case 'свободен':
        color = '#64B5F6';
        break;
      default:
        color = '#9E9E9E';
    }
    
    return (
      <Chip 
        label={status} 
        sx={{ 
          bgcolor: color,
          color: status === 'в рейсе' ? '#fff' : '#000',
          fontWeight: 500,
          borderRadius: '4px',
          minWidth: '80px',
          justifyContent: 'center'
        }} 
      />
    );
  };

  // Отображение имени водителя или "Не назначен"
  const renderDriverName = (bus: Bus) => {
    if (bus.driverId) {
      // Если есть ID водителя и объект driver с fullName
      if (bus.driver && bus.driver.fullName) {
        return <span>{bus.driver.fullName}</span>;
      }
      
      // Если есть ID водителя, но нет имени, ищем в списке drivers
      const driverFromList = drivers.find(d => (d.id || d.ID) === bus.driverId);
      if (driverFromList && driverFromList.fullName) {
        return <span>{driverFromList.fullName}</span>;
      }
      
      // Если не нашли в списке, показываем ID
      return <span>Водитель ID:{bus.driverId}</span>;
    }
    
    // Если нет ID водителя
    return <span style={{ color: 'gray' }}>Не назначен</span>;
  };
  
  // Отображение имени мастера или "Не назначен"
  const renderMechanicName = (bus: Bus) => {
    if (bus.mechanicId) {
      // Если есть ID мастера и объект mechanic с fullName
      if (bus.mechanic && bus.mechanic.fullName) {
        return <span>{bus.mechanic.fullName}</span>;
      }
      
      // Если есть ID мастера, но нет имени, ищем в списке mechanics
      const mechanicFromList = mechanics.find(m => (m.id || m.ID) === bus.mechanicId);
      if (mechanicFromList && mechanicFromList.fullName) {
        return <span>{mechanicFromList.fullName}</span>;
      }
      
      // Если не нашли в списке, показываем ID
      return <span>Мастер ID:{bus.mechanicId}</span>;
    }
    
    // Если нет ID мастера
    return <span style={{ color: 'gray' }}>Не назначен</span>;
  };

  if (loading) {
    return <Typography>Загрузка...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Автобусы
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={handleAddBus}
          sx={{ bgcolor: '#3f51b5' }}
        >
          Добавить автобус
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
              <MenuItem value="в рейсе">В рейсе</MenuItem>
              <MenuItem value="в ремонте">В ремонте</MenuItem>
              <MenuItem value="свободен">Свободен</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="model-filter-label">Модель</InputLabel>
            <Select
              labelId="model-filter-label"
              id="model-filter"
              value={modelFilter}
              label="Модель"
              onChange={handleModelChange}
            >
              <MenuItem value="all">Все модели</MenuItem>
              {models.map(model => (
                <MenuItem key={model} value={model}>{model}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="driver-filter-label">Водитель</InputLabel>
            <Select
              labelId="driver-filter-label"
              id="driver-filter"
              value={driverFilter}
              label="Водитель"
              onChange={handleDriverChange}
            >
              <MenuItem value="all">Все водители</MenuItem>
              {drivers && drivers.length > 0 ? (
                drivers.map(driver => {
                  const driverId = driver.id || driver.ID;
                  const driverName = driver.fullName || 'Водитель';
                  return (
                    <MenuItem key={driverId || Math.random()} value={driverId?.toString() || ''}>
                      {driverName}
                    </MenuItem>
                  );
                })
              ) : (
                <MenuItem disabled>Нет доступных водителей</MenuItem>
              )}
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
              {mechanics && mechanics.length > 0 ? (
                mechanics.map(mechanic => {
                  const mechanicId = mechanic.id || mechanic.ID;
                  const mechanicName = mechanic.fullName || 'Мастер';
                  return (
                    <MenuItem key={mechanicId || Math.random()} value={mechanicId?.toString() || ''}>
                      {mechanicName}
                    </MenuItem>
                  );
                })
              ) : (
                <MenuItem disabled>Нет доступных мастеров</MenuItem>
              )}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Госномер</TableCell>
              <TableCell>Модель</TableCell>
              <TableCell>Год выпуска</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell>Водитель</TableCell>
              <TableCell>Мастер</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredBuses.length > 0 ? (
              filteredBuses.map((bus) => {
                return (
                  <TableRow key={bus.id}>
                    <TableCell>{bus.id}</TableCell>
                    <TableCell>{bus.licensePlate}</TableCell>
                    <TableCell>{bus.model1 || bus.model}</TableCell>
                    <TableCell>{bus.year}</TableCell>
                    <TableCell>{getStatusChip(bus.status)}</TableCell>
                    <TableCell>{renderDriverName(bus)}</TableCell>
                    <TableCell>{renderMechanicName(bus)}</TableCell>
                    <TableCell align="center">
                      <IconButton color="primary" onClick={() => handleEditBus(bus)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDeleteBus(bus.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  {loading ? 'Загрузка данных...' : 'Нет доступных автобусов'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveBus}>
          <DialogTitle>
            {currentBus ? 'Редактировать автобус' : 'Добавить автобус'}
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Заполните информацию об автобусе
            </DialogContentText>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                name="licensePlate"
                label="Госномер"
                fullWidth
                required
                defaultValue={currentBus?.licensePlate || ''}
              />
              <TextField
                name="model"
                label="Модель"
                fullWidth
                required
                defaultValue={currentBus?.model || ''}
              />
              <TextField
                name="year"
                label="Год выпуска"
                type="number"
                fullWidth
                required
                defaultValue={currentBus?.year || new Date().getFullYear()}
                InputProps={{ inputProps: { min: 1990, max: new Date().getFullYear() } }}
              />
              <FormControl fullWidth>
                <InputLabel id="status-label">Статус</InputLabel>
                <Select
                  labelId="status-label"
                  name="status"
                  label="Статус"
                  defaultValue={currentBus?.status || 'свободен'}
                >
                  <MenuItem value="в рейсе">В рейсе</MenuItem>
                  <MenuItem value="в ремонте">В ремонте</MenuItem>
                  <MenuItem value="свободен">Свободен</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel id="driver-label">Водитель</InputLabel>
                <Select
                  labelId="driver-label"
                  name="driverId"
                  label="Водитель"
                  defaultValue={currentBus?.driverId || ''}
                >
                  <MenuItem value="">Не назначен</MenuItem>
                  {drivers && drivers.length > 0 ? (
                    drivers.map(driver => {
                      const driverId = driver.id || driver.ID;
                      const driverName = driver.fullName || 'Водитель';
                      return (
                        <MenuItem key={driverId || Math.random()} value={driverId?.toString() || ''}>
                          {driverName}
                        </MenuItem>
                      );
                    })
                  ) : (
                    <MenuItem disabled>Нет доступных водителей</MenuItem>
                  )}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel id="mechanic-label">Мастер</InputLabel>
                <Select
                  labelId="mechanic-label"
                  name="mechanicId"
                  label="Мастер"
                  defaultValue={currentBus?.mechanicId || ''}
                >
                  <MenuItem value="">Не назначен</MenuItem>
                  {mechanics && mechanics.length > 0 ? (
                    mechanics.map(mechanic => {
                      const mechanicId = mechanic.id || mechanic.ID;
                      const mechanicName = mechanic.fullName || 'Мастер';
                      return (
                        <MenuItem key={mechanicId || Math.random()} value={mechanicId?.toString() || ''}>
                          {mechanicName}
                        </MenuItem>
                      );
                    })
                  ) : (
                    <MenuItem disabled>Нет доступных мастеров</MenuItem>
                  )}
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

export default BusesPage; 