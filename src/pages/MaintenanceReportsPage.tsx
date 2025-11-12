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
  InputLabel,
  InputAdornment
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { maintenanceReportApi, busApi, userApi } from '../services/api';

interface MaintenanceReport {
  id: number;
  busId: number;
  bus: {
    licensePlate: string;
  };
  maintenanceType: string;
  mechanicId: number;
  mechanic: {
    fullName: string;
  };
  date: string;
  cost: number;
}

interface Bus {
  id: number;
  licensePlate: string;
}

interface User {
  id: number;
  fullName: string;
}

const MaintenanceReportsPage: React.FC = () => {
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<MaintenanceReport[]>([]);
  const [busFilter, setBusFilter] = useState('all');
  const [mechanicFilter, setMechanicFilter] = useState('all');
  const [buses, setBuses] = useState<Bus[]>([]);
  const [mechanics, setMechanics] = useState<User[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentReport, setCurrentReport] = useState<MaintenanceReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsResponse, busesResponse, mechanicsResponse] = await Promise.all([
          maintenanceReportApi.getAll(),
          busApi.getAll(),
          userApi.getMechanics()
        ]);
        
        setReports(reportsResponse.data as MaintenanceReport[]);
        setFilteredReports(reportsResponse.data as MaintenanceReport[]);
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
    filterReports();
  }, [busFilter, mechanicFilter, dateFilter, reports]);

  const filterReports = () => {
    let filtered = [...reports];
    
    if (busFilter !== 'all') {
      filtered = filtered.filter(report => report.busId === parseInt(busFilter));
    }
    
    if (mechanicFilter !== 'all') {
      filtered = filtered.filter(report => report.mechanicId === parseInt(mechanicFilter));
    }
    
    if (dateFilter) {
      filtered = filtered.filter(report => report.date === dateFilter);
    }
    
    setFilteredReports(filtered);
  };

  const handleBusChange = (event: SelectChangeEvent) => {
    setBusFilter(event.target.value);
  };

  const handleMechanicChange = (event: SelectChangeEvent) => {
    setMechanicFilter(event.target.value);
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDateFilter(event.target.value);
  };

  const handleAddReport = () => {
    setCurrentReport(null);
    setOpenDialog(true);
  };

  const handleViewReport = (report: MaintenanceReport) => {
    setCurrentReport(report);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSaveReport = async (event: React.FormEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const reportData = {
      busId: parseInt(formData.get('busId') as string),
      maintenanceType: formData.get('maintenanceType') as string,
      mechanicId: parseInt(formData.get('mechanicId') as string),
      date: formData.get('date') as string,
      cost: parseFloat(formData.get('cost') as string),
    };
    
    try {
      if (currentReport) {
        const response = await maintenanceReportApi.update(currentReport.id, reportData);
        setReports(reports.map(report => report.id === currentReport.id ? response.data as MaintenanceReport : report));
      } else {
        const response = await maintenanceReportApi.create(reportData);
        setReports([...reports, response.data as MaintenanceReport]);
      }
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving maintenance report:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(amount);
  };

  if (loading) {
    return <Typography>Загрузка...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Отчёты о ремонте
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={handleAddReport}
          sx={{ bgcolor: '#3f51b5' }}
        >
          Добавить отчёт
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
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
              {mechanics && mechanics.map(mechanic => (
                <MenuItem key={mechanic.id} value={mechanic.id.toString()}>{mechanic.fullName}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Дата"
            type="date"
            size="small"
            value={dateFilter}
            onChange={handleDateChange}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 150 }}
          />
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Автобус</TableCell>
              <TableCell>Тип ремонта</TableCell>
              <TableCell>Мастер</TableCell>
              <TableCell>Дата</TableCell>
              <TableCell>Стоимость</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredReports && filteredReports.length > 0 ? (
              filteredReports.map(report => (
                <TableRow key={report.id}>
                  <TableCell>{report.id}</TableCell>
                  <TableCell>{report.bus?.licensePlate || 'Н/Д'}</TableCell>
                  <TableCell>{report.maintenanceType}</TableCell>
                  <TableCell>{report.mechanic?.fullName || 'Н/Д'}</TableCell>
                  <TableCell>{report.date}</TableCell>
                  <TableCell>{formatCurrency(report.cost || 0)}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => handleViewReport(report)}
                      sx={{ color: '#3f51b5' }}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Нет доступных отчётов
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {currentReport ? 'Редактировать отчёт' : 'Новый отчёт'}
        </DialogTitle>
        <form onSubmit={handleSaveReport}>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Заполните все поля для {currentReport ? 'обновления' : 'создания'} отчёта о ремонте.
            </DialogContentText>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="bus-label">Автобус</InputLabel>
                <Select
                  labelId="bus-label"
                  name="busId"
                  label="Автобус"
                  defaultValue={currentReport?.busId?.toString() || ''}
                  required
                >
                  {buses && buses.map(bus => (
                    <MenuItem key={bus.id} value={bus.id.toString()}>{bus.licensePlate}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="mechanic-label">Мастер</InputLabel>
                <Select
                  labelId="mechanic-label"
                  name="mechanicId"
                  label="Мастер"
                  defaultValue={currentReport?.mechanicId?.toString() || ''}
                  required
                >
                  {mechanics && mechanics.map(mechanic => (
                    <MenuItem key={mechanic.id} value={mechanic.id.toString()}>
                      {mechanic.fullName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Тип ремонта"
                name="maintenanceType"
                defaultValue={currentReport?.maintenanceType || ''}
                required
                fullWidth
              />

              <TextField
                label="Дата"
                name="date"
                type="date"
                defaultValue={currentReport?.date || new Date().toISOString().split('T')[0]}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Стоимость"
                name="cost"
                type="number"
                defaultValue={currentReport?.cost || ''}
                required
                fullWidth
                InputProps={{
                  startAdornment: <InputAdornment position="start">₽</InputAdornment>,
                }}
              />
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

export default MaintenanceReportsPage; 