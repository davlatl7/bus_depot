export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

export const ROLES = {
  ADMIN: 'admin',
  DIRECTOR: 'director',
  DRIVER: 'driver',
  MECHANIC: 'mechanic',
} as const;

export const BUS_STATUS = {
  ACTIVE: 'active',
  MAINTENANCE: 'maintenance',
  REPAIR: 'repair',
  INACTIVE: 'inactive',
} as const;

export const MAINTENANCE_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const SCHEDULE_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
} as const;

export const ROUTES = {
  LOGIN: '/login',
  DIRECTOR: {
    DASHBOARD: '/director',
    USERS: '/director/users',
    BUSES: '/director/buses',
    MAINTENANCE: '/director/maintenance',
    SCHEDULES: '/director/schedules',
    REPORTS: '/director/reports',
    PROFILE: '/director/profile',
  },
  DRIVER: {
    DASHBOARD: '/driver',
    SCHEDULES: '/driver/schedules',
    PROFILE: '/driver/profile',
  },
  MECHANIC: {
    DASHBOARD: '/mechanic',
    MAINTENANCE: '/mechanic/maintenance',
    PROFILE: '/mechanic/profile',
  },
} as const;

export const TABLE_ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

export const DEFAULT_PAGE_SIZE = 10;

export const DATE_FORMAT = 'dd.MM.yyyy';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'dd.MM.yyyy HH:mm';

export const PHONE_REGEX = /^\+?[1-9]\d{10,14}$/;
export const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'Это поле обязательно для заполнения',
  INVALID_EMAIL: 'Введите корректный email',
  INVALID_PHONE: 'Введите корректный номер телефона',
  INVALID_PASSWORD: 'Пароль должен содержать минимум 8 символов, включая буквы и цифры',
  PASSWORDS_DONT_MATCH: 'Пароли не совпадают',
  SERVER_ERROR: 'Произошла ошибка сервера',
  NETWORK_ERROR: 'Ошибка сети',
  UNAUTHORIZED: 'Необходима авторизация',
  FORBIDDEN: 'Нет доступа',
  NOT_FOUND: 'Ресурс не найден',
} as const;

export const SUCCESS_MESSAGES = {
  SAVED: 'Данные успешно сохранены',
  DELETED: 'Данные успешно удалены',
  UPDATED: 'Данные успешно обновлены',
  CREATED: 'Данные успешно созданы',
} as const;

export const CONFIRM_MESSAGES = {
  DELETE: 'Вы уверены, что хотите удалить этот элемент?',
  CANCEL: 'Вы уверены, что хотите отменить это действие?',
  LOGOUT: 'Вы уверены, что хотите выйти из системы?',
} as const; 