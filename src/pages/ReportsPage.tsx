import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Button,
  InputLabel,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from '@mui/material';
import { FileDownload as FileDownloadIcon } from '@mui/icons-material';
import { busApi, driverScheduleApi } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

interface BusStatusByModel {
  model: string;
  inRoute: number;
  inMaintenance: number;
  available: number;
  total: number;
}

// Create a fallback component for charts
const ChartFallback = ({ title }: { title: string }) => (
  <Box sx={{ 
    height: '100%', 
    width: '100%', 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center',
    bgcolor: '#f5f5f5',
    borderRadius: 1
  }}>
    <Typography variant="body1" color="text.secondary">
      {title}
    </Typography>
  </Box>
);

// Add a simple data table component
const DataTable = ({ data, columns }: { data: any[], columns: { field: string, header: string }[] }) => (
  <Box sx={{ width: '100%', overflowX: 'auto' }}>
    <Table size="small">
      <TableHead>
        <TableRow>
          {columns.map((column) => (
            <TableCell key={column.field}>{column.header}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {data.map((row, index) => (
          <TableRow key={index}>
            {columns.map((column) => (
              <TableCell key={column.field}>{row[column.field]}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Box>
);

const ReportsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [busStatusByModel, setBusStatusByModel] = useState<BusStatusByModel[]>([]);
  const [driverFilter, setDriverFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Prepare chart data
  const [busStatusChartData, setBusStatusChartData] = useState<any>(null);
  const [busModelDistributionData, setBusModelDistributionData] = useState<any>(null);
  const [driverScheduleChartData, setDriverScheduleChartData] = useState<any>(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await busApi.getStatusByModel();
        const data = response.data as BusStatusByModel[];
        
        // If data is empty or undefined, use mock data
        if (!data || data.length === 0) {
          const mockData: BusStatusByModel[] = [
            {
              model: 'ЛиАЗ',
              inRoute: 6,
              inMaintenance: 2,
              available: 2,
              total: 10
            },
            {
              model: 'ПАЗ',
              inRoute: 5,
              inMaintenance: 1,
              available: 2,
              total: 8
            },
            {
              model: 'НефАЗ',
              inRoute: 3,
              inMaintenance: 1,
              available: 2,
              total: 6
            }
          ];
          setBusStatusByModel(mockData);
          prepareChartData(mockData);
        } else {
          setBusStatusByModel(data);
          prepareChartData(data);
        }
      } catch (error) {
        console.error('Error fetching bus status data:', error);
        
        // Use mock data in case of error
        const mockData: BusStatusByModel[] = [
          {
            model: 'ЛиАЗ',
            inRoute: 6,
            inMaintenance: 2,
            available: 2,
            total: 10
          },
          {
            model: 'ПАЗ',
            inRoute: 5,
            inMaintenance: 1,
            available: 2,
            total: 8
          },
          {
            model: 'НефАЗ',
            inRoute: 3,
            inMaintenance: 1,
            available: 2,
            total: 6
          }
        ];
        setBusStatusByModel(mockData);
        prepareChartData(mockData);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Function to prepare chart data
  const prepareChartData = (data: BusStatusByModel[]) => {
    // Prepare bus status chart data
    setBusStatusChartData({
      labels: data.map(item => item.model),
      datasets: [
        {
          label: 'В рейсе',
          data: data.map(item => item.inRoute || 0),
          backgroundColor: '#4CAF50',
        },
        {
          label: 'В ремонте',
          data: data.map(item => item.inMaintenance || 0),
          backgroundColor: '#FF9800',
        },
        {
          label: 'Свободны',
          data: data.map(item => item.available || 0),
          backgroundColor: '#2196F3',
        },
      ],
    });
    
    // Prepare bus model distribution data
    setBusModelDistributionData({
      labels: data.map(item => item.model),
      datasets: [
        {
          label: 'Количество автобусов',
          data: data.map(item => item.total),
          backgroundColor: [
            '#4CAF50',
            '#FF9800',
            '#2196F3',
          ],
          borderColor: [
            '#388E3C',
            '#F57C00',
            '#1976D2',
          ],
          borderWidth: 1,
        },
      ],
    });
    
    // Prepare driver schedule data
    setDriverScheduleChartData({
      labels: ['Смирнов А.В.', 'Иванов И.И.', 'Петров П.П.', 'Сидоров С.С.', 'Козлов К.К.'],
      datasets: [
        {
          label: 'Часы работы',
          data: [32, 28, 35, 30, 25],
          backgroundColor: '#3f51b5',
        },
      ],
    });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleDriverChange = (event: SelectChangeEvent) => {
    setDriverFilter(event.target.value);
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDateFilter(event.target.value);
  };

  const handleExportCSV = () => {
    // In a real application, this would generate and download a CSV file
    alert('Экспорт CSV файла...');
  };

  const busStatusChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
        beginAtZero: true,
      },
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  const driverScheduleOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography variant="h6">Загрузка данных...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Отчёты
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<FileDownloadIcon />}
          onClick={handleExportCSV}
          sx={{ bgcolor: '#3f51b5' }}
        >
          Экспорт CSV
        </Button>
      </Box>

      <Paper sx={{ borderRadius: 2 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          sx={{ 
            borderBottom: 1, 
            borderColor: 'divider',
            '& .MuiTab-root': { textTransform: 'none' },
            '& .Mui-selected': { color: '#3f51b5' },
            '& .MuiTabs-indicator': { backgroundColor: '#3f51b5' },
          }}
        >
          <Tab label="Состояние автобусов" />
          <Tab label="График водителей" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ p: 2 }}>
            <FormControl size="small" sx={{ minWidth: 150, mb: 3 }}>
              <InputLabel id="model-filter-label">Модель</InputLabel>
              <Select
                labelId="model-filter-label"
                id="model-filter"
                value="all"
                label="Модель"
              >
                <MenuItem value="all">Все модели</MenuItem>
                {Array.isArray(busStatusByModel) ? busStatusByModel.map(item => (
                  <MenuItem key={item.model} value={item.model}>{item.model}</MenuItem>
                )) : null}
              </Select>
            </FormControl>

            <Typography variant="h6" sx={{ mb: 2 }}>
              Диаграмма состояния автобусов
            </Typography>
            <Box sx={{ height: 400, mb: 4 }}>
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <ChartFallback title="Диаграмма состояния автобусов" />
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>Данные:</Typography>
                  <DataTable 
                    data={busStatusByModel} 
                    columns={[
                      { field: 'model', header: 'Модель' },
                      { field: 'inRoute', header: 'В рейсе' },
                      { field: 'inMaintenance', header: 'В ремонте' },
                      { field: 'available', header: 'Свободны' },
                      { field: 'total', header: 'Всего' }
                    ]} 
                  />
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 4 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Распределение по моделям
                </Typography>
                <Box sx={{ height: 300 }}>
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <ChartFallback title="Круговая диаграмма распределения по моделям" />
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Данные:</Typography>
                      <DataTable 
                        data={busStatusByModel.map(item => ({ model: item.model, total: item.total }))} 
                        columns={[
                          { field: 'model', header: 'Модель' },
                          { field: 'total', header: 'Количество' }
                        ]} 
                      />
                    </Box>
                  </Box>
                </Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Статистика по автобусам
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Всего автобусов:</Typography>
                    <Typography fontWeight="bold">
                      {Array.isArray(busStatusByModel) ? busStatusByModel.reduce((sum, item) => sum + (item.total || 0), 0) : 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>В рейсе:</Typography>
                    <Typography fontWeight="bold" color="success.main">
                      {Array.isArray(busStatusByModel) ? busStatusByModel.reduce((sum, item) => sum + (item.inRoute || 0), 0) : 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>В ремонте:</Typography>
                    <Typography fontWeight="bold" color="warning.main">
                      {Array.isArray(busStatusByModel) ? busStatusByModel.reduce((sum, item) => sum + (item.inMaintenance || 0), 0) : 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Свободны:</Typography>
                    <Typography fontWeight="bold" color="info.main">
                      {Array.isArray(busStatusByModel) ? busStatusByModel.reduce((sum, item) => sum + (item.available || 0), 0) : 0}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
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
                  <MenuItem value="1">Смирнов А.В.</MenuItem>
                  <MenuItem value="2">Иванов И.И.</MenuItem>
                  <MenuItem value="3">Петров П.П.</MenuItem>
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

            <Typography variant="h6" sx={{ mb: 2 }}>
              График водителей
            </Typography>
            <Box sx={{ height: 400 }}>
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <ChartFallback title="График работы водителей" />
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>Данные:</Typography>
                  <DataTable 
                    data={[
                      { name: 'Смирнов А.В.', hours: 32 },
                      { name: 'Иванов И.И.', hours: 28 },
                      { name: 'Петров П.П.', hours: 35 },
                      { name: 'Сидоров С.С.', hours: 30 },
                      { name: 'Козлов К.К.', hours: 25 }
                    ]} 
                    columns={[
                      { field: 'name', header: 'Водитель' },
                      { field: 'hours', header: 'Часы работы' }
                    ]} 
                  />
                </Box>
              </Box>
            </Box>

            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
              Детальная информация
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Всего водителей:</Typography>
                <Typography fontWeight="bold">5</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Среднее время работы:</Typography>
                <Typography fontWeight="bold">30 часов</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Максимальное время работы:</Typography>
                <Typography fontWeight="bold">35 часов (Петров П.П.)</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Минимальное время работы:</Typography>
                <Typography fontWeight="bold">25 часов (Козлов К.К.)</Typography>
              </Box>
            </Box>
          </Box>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default ReportsPage; 