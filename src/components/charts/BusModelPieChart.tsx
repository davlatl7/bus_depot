import React from 'react';
import { Box, Typography, Paper, Divider } from '@mui/material';

interface BusModelData {
  model: string;
  count: number;
}

interface BusModelPieChartProps {
  data: BusModelData[];
  title?: string;
  height?: number;
}

const BusModelPieChart: React.FC<BusModelPieChartProps> = ({
  data,
  title = 'Распределение моделей автобусов',
  height = 300
}) => {
  // Color palette
  const colors = [
    '#4CAF50', '#FF9800', '#2196F3', '#F44336', '#9C27B0', 
    '#673AB7', '#3F51B5', '#009688', '#FFEB3B', '#795548'
  ];

  // Calculate total for percentage
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Paper elevation={2} sx={{ p: 2, height: '100%' }}>
      {title && (
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
      )}
      <Box sx={{ height: height, overflow: 'auto' }}>
        {data.map((item, index) => {
          const percentage = Math.round((item.count / total) * 100);
          return (
            <Box key={index} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box 
                  sx={{ 
                    width: 16, 
                    height: 16, 
                    bgcolor: colors[index % colors.length],
                    mr: 1 
                  }} 
                />
                <Typography variant="body1">
                  {item.model}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  {item.count} ({percentage}%)
                </Typography>
              </Box>
              <Box 
                sx={{ 
                  height: 8, 
                  width: `${percentage}%`, 
                  bgcolor: colors[index % colors.length],
                  borderRadius: 1,
                  mt: 0.5
                }} 
              />
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

export default BusModelPieChart; 