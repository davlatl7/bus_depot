import React from 'react';
import { Box, Typography, Paper, Divider } from '@mui/material';

interface BusStatusByModel {
  model: string;
  inRoute: number;
  inMaintenance: number;
  available: number;
  total: number;
}

interface BusStatusChartProps {
  data: BusStatusByModel[];
  title?: string;
  height?: number;
}

const BusStatusChart: React.FC<BusStatusChartProps> = ({ 
  data, 
  title = 'Статус автобусов по моделям', 
  height = 300 
}) => {
  return (
    <Paper elevation={2} sx={{ p: 2, height: '100%' }}>
      {title && (
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
      )}
      <Box sx={{ height: height, overflow: 'auto' }}>
        {data.map((item, index) => (
          <Box key={index} sx={{ mb: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold">
              {item.model}
            </Typography>
            <Divider sx={{ mb: 1 }} />
            <Box sx={{ display: 'flex', mb: 1 }}>
              <Box sx={{ width: '33%' }}>
                <Box sx={{ height: 20, bgcolor: '#4CAF50', mb: 1 }} />
                <Typography variant="body2">В рейсе: {item.inRoute}</Typography>
              </Box>
              <Box sx={{ width: '33%' }}>
                <Box sx={{ height: 20, bgcolor: '#FF9800', mb: 1 }} />
                <Typography variant="body2">В ремонте: {item.inMaintenance}</Typography>
              </Box>
              <Box sx={{ width: '33%' }}>
                <Box sx={{ height: 20, bgcolor: '#2196F3', mb: 1 }} />
                <Typography variant="body2">Свободны: {item.available}</Typography>
              </Box>
            </Box>
            <Typography variant="body2" align="right">
              Всего: {item.total}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

export default BusStatusChart; 