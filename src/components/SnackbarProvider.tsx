import React, { useState, useEffect } from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';
import { SnackbarMessage } from '../utils/notifications';

// Компонент для отображения уведомлений
const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<AlertColor>('info');
  const [autoHideDuration, setAutoHideDuration] = useState<number>(5000);
  const [position, setPosition] = useState({
    vertical: 'bottom' as 'top' | 'bottom',
    horizontal: 'center' as 'left' | 'center' | 'right'
  });

  // Слушаем события showSnackbar
  useEffect(() => {
    const handleShowSnackbar = (event: Event) => {
      const customEvent = event as CustomEvent<SnackbarMessage>;
      const { message, type, autoHideDuration, position } = customEvent.detail;
      
      setMessage(message);
      setSeverity(type as AlertColor);
      if (autoHideDuration) setAutoHideDuration(autoHideDuration);
      if (position) setPosition(position);
      setOpen(true);
    };

    // Регистрируем обработчик события
    document.addEventListener('showSnackbar', handleShowSnackbar);

    // Очищаем обработчик при размонтировании
    return () => {
      document.removeEventListener('showSnackbar', handleShowSnackbar);
    };
  }, []);

  // Обработчик закрытия Snackbar
  const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  return (
    <>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={autoHideDuration}
        onClose={handleClose}
        anchorOrigin={position}
      >
        <Alert
          onClose={handleClose}
          severity={severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SnackbarProvider; 