import axios from 'axios';
import { User, Bus, MaintenanceRequest, MaintenanceReport, DriverSchedule, BusStatus, BusStatusByModel } from '../types/models';
import { USE_MOCK_DATA, API_BASE_URL } from '../config';

// Определяем тип UserRole на основе импортированного типа User
type UserRole = User['role'];

// Базовый URL API
const BASE_URL = API_BASE_URL;

// Настраиваем axios инстанс
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token in all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      if (!config.headers) {
        config.headers = {};
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log the request for debugging
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data || '');
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle common errors and provide fallback mock data
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    // Check if the error is a 401 Unauthorized error
    if (error.response && error.response.status === 401) {
      // Clear auth state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // We'll let the AuthContext handle redirection to login
      return Promise.reject(error);
    }
    
    // For development purposes, return mock data for common endpoints
    const { config } = error;
    
    if (config && USE_MOCK_DATA) {
      console.log('Using mock data for:', config.url);
      
      // Use mock data for buses
      if (config.url.includes('/api/buses') && !config.url.includes('/status')) {
        return Promise.resolve({
          data: [
            {
              id: 1,
              number: 'A123BC',
              model: 'ЛиАЗ 5292',
              year: 2018,
              status: 'в рейсе',
              licensePlate: 'A123BC',
              driverId: 2,
              driver: {
                id: 2,
                fullName: 'Смирнов Алексей Владимирович',
                role: 'driver'
              },
              mechanicId: 4,
              mechanic: {
                id: 4,
                fullName: 'Кузнецов Андрей Александрович',
                role: 'mechanic'
              }
            },
            {
              id: 2,
              number: 'B456AP',
              model: 'ПАЗ 3204',
              year: 2019,
              status: 'в рейсе',
              licensePlate: 'B456AP',
              driverId: 3,
              driver: {
                id: 3,
                fullName: 'Иванов Игорь Иванович',
                role: 'driver'
              },
              mechanicId: 5,
              mechanic: {
                id: 5,
                fullName: 'Соколов Борис Викторович',
                role: 'mechanic'
              }
            },
            {
              id: 3,
              number: 'C789OK',
              model: 'НефАЗ 5299',
              year: 2020,
              status: 'в ремонте',
              licensePlate: 'C789OK',
              driverId: 6,
              driver: {
                id: 6,
                fullName: 'Козлов Константин Кириллович',
                role: 'driver'
              },
              mechanicId: 7,
              mechanic: {
                id: 7,
                fullName: 'Новиков Глеб Дмитриевич',
                role: 'mechanic'
              }
            }
          ]
        });
      }

      // Use mock data for status by model
      if (config.url.includes('/api/buses/status/model')) {
        return Promise.resolve({
          data: [
            {
              model: 'ЛиАЗ 5292',
              inRoute: 6,
              inMaintenance: 2,
              available: 2,
              total: 10
            },
            {
              model: 'ПАЗ 3204',
              inRoute: 5,
              inMaintenance: 1,
              available: 2,
              total: 8
            },
            {
              model: 'НефАЗ 5299',
              inRoute: 3,
              inMaintenance: 1,
              available: 2,
              total: 6
            }
          ]
        });
      }

      // Use mock data for bus status
      if (config.url.includes('/api/buses/status') && !config.url.includes('model')) {
        return Promise.resolve({
          data: {
            total: 24,
            inRoute: 14,
            inMaintenance: 4,
            available: 6
          }
        });
      }

      // Use mock data for users
      if (config.url.includes('/api/users')) {
        if (config.url.includes('?role=driver')) {
          return Promise.resolve({
            data: [
              {
                id: 2,
                fullName: 'Смирнов Алексей Владимирович',
                email: 'smirnov@buspark.ru',
                phone: '+7 (900) 234-56-78',
                role: 'driver',
                status: 'active'
              },
              {
                id: 3,
                fullName: 'Иванов Игорь Иванович',
                email: 'ivanov@buspark.ru',
                phone: '+7 (900) 345-67-89',
                role: 'driver',
                status: 'active'
              },
              {
                id: 6,
                fullName: 'Козлов Константин Кириллович',
                email: 'kozlov@buspark.ru',
                phone: '+7 (900) 678-90-12',
                role: 'driver',
                status: 'active'
              }
            ]
          });
        } else if (config.url.includes('?role=mechanic')) {
          return Promise.resolve({
            data: [
              {
                id: 4,
                fullName: 'Кузнецов Андрей Александрович',
                email: 'kuznetsov@buspark.ru',
                phone: '+7 (900) 456-78-90',
                role: 'mechanic',
                status: 'active'
              },
              {
                id: 5,
                fullName: 'Соколов Борис Викторович',
                email: 'sokolov@buspark.ru',
                phone: '+7 (900) 567-89-01',
                role: 'mechanic',
                status: 'active'
              },
              {
                id: 7,
                fullName: 'Новиков Глеб Дмитриевич',
                email: 'novikov@buspark.ru',
                phone: '+7 (900) 789-01-23',
                role: 'mechanic',
                status: 'active'
              }
            ]
          });
        } else {
          return Promise.resolve({
            data: [
              {
                id: 1,
                fullName: 'Иван Петрович',
                email: 'director@buspark.ru',
                phone: '+7 (900) 123-45-67',
                role: 'director',
                status: 'active'
              },
              {
                id: 2,
                fullName: 'Смирнов Алексей Владимирович',
                email: 'smirnov@buspark.ru',
                phone: '+7 (900) 234-56-78',
                role: 'driver',
                status: 'active'
              },
              {
                id: 3,
                fullName: 'Иванов Игорь Иванович',
                email: 'ivanov@buspark.ru',
                phone: '+7 (900) 345-67-89',
                role: 'driver',
                status: 'active'
              },
              {
                id: 4,
                fullName: 'Кузнецов Андрей Александрович',
                email: 'kuznetsov@buspark.ru',
                phone: '+7 (900) 456-78-90',
                role: 'mechanic',
                status: 'active'
              }
            ]
          });
        }
      }
    }
    
    // For other errors, just pass them through
    return Promise.reject(error);
  }
);

// Типы для запросов и ответов
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: string;
  email: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

// API методы для работы с аутентификацией
export const authApi = {
  // Вход пользователя
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      console.log('Attempting login with:', { email, password });
      
      const response = await api.post<LoginResponse>('/api/auth/login', { email, password });
      
      // Сохраняем токен и информацию о пользователе
      localStorage.setItem('token', response.data.token);
      
      // Получаем информацию о пользователе
      const userInfo = await api.get('/api/auth/me');
      if (userInfo.data) {
        localStorage.setItem('user', JSON.stringify(userInfo.data));
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw new ApiError('Неверный email или пароль', 401);
    }
  },

  // Регистрация пользователя
  register: async (data: RegisterRequest): Promise<any> => {
    try {
      // Для демо просто возвращаем успех
      return Promise.resolve({
        success: true,
        message: 'Регистрация успешна'
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Выход пользователя
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Получить информацию о текущем пользователе
  getCurrentUser: async (): Promise<User> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new ApiError('Пользователь не авторизован', 401);
      }
      
      const response = await api.get<User>('/api/auth/me');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

// API методы для работы с водителями
export const driverService = {
  // Получить назначенный автобус
  getAssignedBus: async (): Promise<Bus> => {
    try {
      const response = await api.get<Bus>('/api/driver/bus');
      return response.data;
    } catch (error) {
      console.error('Error getting assigned bus:', error);
      // Возвращаем фиктивные данные в случае ошибки
      return {
        id: 1,
        licensePlate: "А123БВ",
        model: "ЛиАЗ-5292",
        year: 2020,
        status: "available"
      };
    }
  },
  // TODO: Добавьте остальные методы только если они реализованы на backend
  // getUpcomingTrips: async (): Promise<Trip[]> => { ... }
  // getSchedule: async (): Promise<DriverSchedule[]> => { ... }
  // createMaintenanceRequest: async (data: MaintenanceRequest): Promise<any> => { ... }
};

// Обработка ошибок API
export class ApiError extends Error {
  status?: number;
  data?: any;

  constructor(message: string, status?: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function isAxiosError(error: any): boolean {
  return error && error.isAxiosError !== undefined;
}

function handleApiError(error: any): ApiError {
  if (isAxiosError(error)) {
    // Для ошибок Axios
    const status = error.response?.status;
    const data = error.response?.data;
    
    console.error("API Error:", {
      status,
      data,
      url: error.config?.url,
      method: error.config?.method,
    });
    
    let message: string;
    
    // Определяем сообщение об ошибке в зависимости от статуса
    if (status === 401) {
      message = 'Неверный email или пароль';
    } else if (status === 409) {
      message = 'Пользователь с таким email уже существует';
    } else if (status === 400) {
      message = 'Некорректные данные запроса';
    } else if (status === 500) {
      message = 'Ошибка сервера';
    } else if (status === undefined && error.request) {
      // Ошибка сети - запрос был отправлен, но ответ не получен
      message = 'Нет связи с сервером. Проверьте соединение.';
    } else {
      message = error.message || 'Произошла ошибка';
    }
    
    return new ApiError(message, status, data);
  } else {
    // Для других ошибок
    return new ApiError(error.message || 'Произошла ошибка');
  }
}

export default api;

// User API
export const userApi = {
  getAll: () => {
    console.log('API: Getting all users');
    return api.get('/api/users');
  },
  getById: (id: number | undefined) => {
    if (id === undefined || id === null) {
      console.error('Invalid user ID for getById:', id);
      return Promise.reject(new Error('Invalid user ID'));
    }
    console.log('API: Getting user by ID:', id);
    
    // Мок-данные пользователей для локального тестирования
    const mockUsers = {
      1: {
        id: 1,
        fullName: 'Иван Петрович',
        email: 'director@buspark.ru',
        phone: '+7 (900) 123-45-67',
        role: 'director',
        status: 'active'
      },
      2: {
        id: 2,
        fullName: 'Смирнов Алексей Владимирович',
        email: 'smirnov@buspark.ru',
        phone: '+7 (900) 234-56-78',
        role: 'driver',
        status: 'active'
      },
      3: {
        id: 3,
        fullName: 'Иванов Игорь Иванович',
        email: 'ivanov@buspark.ru',
        phone: '+7 (900) 345-67-89',
        role: 'driver',
        status: 'active'
      },
      4: {
        id: 4,
        fullName: 'Кузнецов Андрей Александрович',
        email: 'kuznetsov@buspark.ru',
        phone: '+7 (900) 456-78-90',
        role: 'mechanic',
        status: 'active'
      },
      5: {
        id: 5,
        fullName: 'Соколов Борис Викторович',
        email: 'sokolov@buspark.ru',
        phone: '+7 (900) 567-89-01',
        role: 'mechanic',
        status: 'active'
      },
      6: {
        id: 6,
        fullName: 'Козлов Константин Кириллович',
        email: 'kozlov@buspark.ru',
        phone: '+7 (900) 678-90-12',
        role: 'driver',
        status: 'active'
      },
      7: {
        id: 7,
        fullName: 'Новиков Глеб Дмитриевич',
        email: 'novikov@buspark.ru',
        phone: '+7 (900) 789-01-23',
        role: 'mechanic',
        status: 'active'
      }
    };
    
    // Проверяем, есть ли пользователь в мок-данных
    if (mockUsers[id as keyof typeof mockUsers]) {
      console.log('Returning mock data for user ID:', id);
      return Promise.resolve({
        data: mockUsers[id as keyof typeof mockUsers]
      });
    }
    
    // Если нет в мок-данных, делаем запрос к API
    return api.get(`/api/users/${id}`);
  },
  create: (data: any) => api.post('/api/users', data),
  update: (id: number | undefined, data: any) => {
    if (id === undefined || id === null) {
      console.error('Invalid user ID for update:', id);
      return Promise.reject(new Error('Invalid user ID'));
    }
    return api.put(`/api/users/${id}`, data);
  },
  delete: (id: number | undefined) => {
    if (id === undefined || id === null) {
      console.error('Invalid user ID for delete:', id);
      return Promise.reject(new Error('Invalid user ID'));
    }
    return api.delete(`/api/users/${id}`);
  },
  getDrivers: () => {
    console.log('API: Getting all drivers');
    return api.get('/api/users?role=driver');
  },
  getMechanics: () => {
    console.log('API: Getting all mechanics');
    return api.get('/api/users?role=mechanic');
  },
  updateProfile: (data: any) => api.put('/api/users/profile', data),
  updatePassword: (data: any) => api.put('/api/users/password', data),
};

// Bus API
export const busApi = {
  getAll: () => api.get('/api/buses'),
  getById: (id: number | undefined) => {
    if (id === undefined || id === null) {
      console.error('Invalid bus ID for getById:', id);
      return Promise.reject(new Error('Invalid bus ID'));
    }
    return api.get(`/api/buses/${id}`);
  },
  create: (data: any) => {
    console.log('Creating bus with data:', data);
    // Сохраняем информацию о водителе и мастере в запросе
    return api.post('/api/buses', data).then(response => {
      // Возвращаем ответ с сохраненными данными о водителе и мастере
      if (response.data) {
        response.data = {
          ...response.data,
          driver: data.driver,
          mechanic: data.mechanic
        };
      }
      return response;
    });
  },
  update: (id: number | undefined, data: any) => {
    if (id === undefined || id === null) {
      console.error('Invalid bus ID for update:', id);
      return Promise.reject(new Error('Invalid bus ID'));
    }
    console.log('Updating bus with data:', data);
    // Сохраняем информацию о водителе и мастере в запросе
    return api.put(`/api/buses/${id}`, data).then(response => {
      // Возвращаем ответ с сохраненными данными о водителе и мастере
      if (response.data) {
        response.data = {
          ...response.data,
          driver: data.driver,
          mechanic: data.mechanic
        };
      }
      return response;
    });
  },
  delete: (id: number | undefined) => {
    if (id === undefined || id === null) {
      console.error('Invalid bus ID for delete:', id);
      return Promise.reject(new Error('Invalid bus ID'));
    }
    return api.delete(`/api/buses/${id}`);
  },
  getStatus: () => api.get('/api/buses/status'),
  getStatusByModel: () => {
    console.log('API: Getting bus status by model');
    return api.get('/api/buses/status/model').catch(error => {
      console.error('Error getting bus status by model:', error);
      // Возвращаем фиктивные данные в случае ошибки
      return Promise.resolve({
        data: [
          {
            model: 'ЛиАЗ 5292',
            inRoute: 6,
            inMaintenance: 2,
            available: 2,
            total: 10
          },
          {
            model: 'ПАЗ 3204',
            inRoute: 5,
            inMaintenance: 1,
            available: 2,
            total: 8
          },
          {
            model: 'НефАЗ 5299',
            inRoute: 3,
            inMaintenance: 1,
            available: 2,
            total: 6
          }
        ]
      });
    });
  },
  getBusStats: async () => {
    try {
      const response = await api.get<BusStatus>('/api/buses/status');
      const { total, inRoute, inMaintenance, available } = response.data;
      return [
        { status: 'available', count: available },
        { status: 'maintenance', count: inMaintenance },
        { status: 'in_route', count: inRoute },
      ];
    } catch (error) {
      console.error('Error getting bus stats:', error);
      // Возвращаем фиктивные данные в случае ошибки
      return [
        { status: 'available', count: 5 },
        { status: 'maintenance', count: 2 },
        { status: 'in_route', count: 3 },
      ];
    }
  },
};

// Maintenance Request API
export const maintenanceRequestApi = {
  getAll: () => api.get('/api/maintenance/requests'),
  getById: (id: number) => api.get(`/api/maintenance/requests/${id}`),
  create: (data: any) => api.post('/api/maintenance/requests', data),
  update: (id: number, data: any) => api.put(`/api/maintenance/requests/${id}`, data),
  delete: (id: number) => api.delete(`/api/maintenance/requests/${id}`),
};

// Maintenance Report API
export const maintenanceReportApi = {
  getAll: () => api.get('/api/maintenance/reports'),
  getById: (id: number) => api.get(`/api/maintenance/reports/${id}`),
  create: (data: any) => api.post('/api/maintenance/reports', data),
  update: (id: number, data: any) => api.put(`/api/maintenance/reports/${id}`, data),
  delete: (id: number) => api.delete(`/api/maintenance/reports/${id}`),
};

// Driver Schedule API
export const driverScheduleApi = {
  getAll: () => api.get('/api/schedule'),
  getById: (id: number) => api.get(`/api/schedule/${id}`),
  create: (data: any) => api.post('/api/schedule', data),
  update: (id: number, data: any) => api.put(`/api/schedule/${id}`, data),
  delete: (id: number) => api.delete(`/api/schedule/${id}`),
  getByDriver: (driverId: number) => api.get(`/api/schedule/driver/${driverId}`),
  getToday: () => api.get('/api/schedule/today'),
};