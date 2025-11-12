import React from 'react';
import { Box, Typography, Paper, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

interface MaintenanceCostData {
  date: string;
  cost: number;
  maintenanceType?: string;
}

interface MaintenanceCostChartProps {
  data: MaintenanceCostData[];
  title?: string;
  height?: number;
  showMaintenanceType?: boolean;
}

const MaintenanceCostChart: React.FC<MaintenanceCostChartProps> = ({
  data,
  title = 'Расходы на техническое обслуживание',
  height = 300,
  showMaintenanceType = false
}) => {
  // Форматирование валюты
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', { 
      style: 'currency', 
      currency: 'RUB',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Сортировка данных по дате
  const sortedData = [...data].sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateA.getTime() - dateB.getTime();
  });

  // Группировка данных по типу технического обслуживания, если требуется
  const groupedData = showMaintenanceType 
    ? sortedData.reduce((acc, item) => {
        const type = item.maintenanceType || 'Другое';
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(item);
        return acc;
      }, {} as Record<string, MaintenanceCostData[]>)
    : { 'Все расходы': sortedData };

  // Расчет общей суммы
  const totalCost = sortedData.reduce((sum, item) => sum + item.cost, 0);

  return (
    <Paper elevation={2} sx={{ p: 2, height: '100%' }}>
      {title && (
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
      )}
      <Box sx={{ height: height, overflow: 'auto' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Дата</TableCell>
                {showMaintenanceType && <TableCell>Тип работ</TableCell>}
                <TableCell align="right">Стоимость</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedData.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.date}</TableCell>
                  {showMaintenanceType && <TableCell>{item.maintenanceType || 'Другое'}</TableCell>}
                  <TableCell align="right">{formatCurrency(item.cost)}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={showMaintenanceType ? 2 : 1} sx={{ fontWeight: 'bold' }}>
                  Итого
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {formatCurrency(totalCost)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Paper>
  );
};

export default MaintenanceCostChart; 