export interface User {
  id: string;
  email: string;
  name: string;
  role: 'director' | 'driver' | 'mechanic';
  createdAt: string;
  updatedAt: string;
}

export interface Bus {
  id: string;
  busNumber: string;
  model: string;
  status: 'active' | 'maintenance' | 'inactive';
  lastMaintenanceDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceRequest {
  id: string;
  busId: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DriverSchedule {
  id: string;
  driverId: string;
  busId: string;
  date: string;
  route: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  createdAt: string;
  updatedAt: string;
} 