import { ROLES, BUS_STATUS, MAINTENANCE_STATUS, SCHEDULE_STATUS, USER_STATUS } from '../constants';

export type Role = typeof ROLES[keyof typeof ROLES];
export type BusStatus = typeof BUS_STATUS[keyof typeof BUS_STATUS];
export type MaintenanceStatus = typeof MAINTENANCE_STATUS[keyof typeof MAINTENANCE_STATUS];
export type ScheduleStatus = typeof SCHEDULE_STATUS[keyof typeof SCHEDULE_STATUS];
export type UserStatus = typeof USER_STATUS[keyof typeof USER_STATUS];

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bus {
  id: string;
  busNumber: string;
  model: string;
  status: BusStatus;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceRequest {
  id: string;
  busId: string;
  bus?: Bus;
  description: string;
  status: MaintenanceStatus;
  assignedTo?: string;
  assignedToUser?: User;
  createdAt: string;
  updatedAt: string;
}

export interface DriverSchedule {
  id: string;
  driverId: string;
  driver?: User;
  busId: string;
  bus?: Bus;
  date: string;
  route: string;
  status: ScheduleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TableColumn<T> {
  id: keyof T;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  format?: (value: any) => string | JSX.Element;
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date' | 'time' | 'select' | 'multiselect';
  required?: boolean;
  options?: { value: string; label: string }[];
  validation?: {
    pattern?: RegExp;
    message?: string;
  };
}

export interface FormData {
  [key: string]: any;
}

export interface FormErrors {
  [key: string]: string;
}

export interface NotificationState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

export interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export interface Breadcrumb {
  label: string;
  path: string;
}

export interface MenuItem {
  text: string;
  icon: React.ReactNode;
  path: string;
  children?: MenuItem[];
}

export interface DashboardStats {
  totalBuses: number;
  activeBuses: number;
  maintenanceBuses: number;
  totalDrivers: number;
  activeDrivers: number;
  totalMechanics: number;
  activeMechanics: number;
  pendingMaintenance: number;
  completedMaintenance: number;
  scheduledRoutes: number;
  completedRoutes: number;
} 