import { SnackbarOrigin } from '@mui/material/Snackbar';

// Типы для настройки уведомлений
export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

export interface SnackbarMessage {
  message: string;
  type: SnackbarType;
  autoHideDuration?: number;
  position?: SnackbarOrigin;
}

// Функция для централизованного вызова событий
export const createSnackbarEvent = (message: SnackbarMessage): void => {
  // Создаем пользовательское событие для уведомлений
  const snackbarEvent = new CustomEvent('showSnackbar', {
    detail: {
      ...message,
      autoHideDuration: message.autoHideDuration || 5000,
      position: message.position || { vertical: 'bottom', horizontal: 'center' }
    }
  });
  
  // Вызываем событие, которое будет слушаться в компоненте Snackbar
  document.dispatchEvent(snackbarEvent);
};

// Упрощенные функции для конкретных типов уведомлений
export const showSuccess = (message: string): void => {
  createSnackbarEvent({ message, type: 'success' });
};

export const showError = (message: string): void => {
  createSnackbarEvent({ message, type: 'error' });
};

export const showInfo = (message: string): void => {
  createSnackbarEvent({ message, type: 'info' });
};

export const showWarning = (message: string): void => {
  createSnackbarEvent({ message, type: 'warning' });
}; 