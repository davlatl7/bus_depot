export interface User {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    role: 'director' | 'driver' | 'mechanic' | 'master';
    status: 'active' | 'inactive';
}

export interface Bus {
    id: number;
    licensePlate: string;
    model: string;
    year: number;
    driverId?: number;
    mechanicId?: number;
    status: 'in_route' | 'maintenance' | 'available';
}

export interface MaintenanceRequest {
    id: number;
    busId: number;
    problem: string;
    description: string;
    driverId: number;
    mechanicId?: number;
    createdAt: string;
    status: 'pending' | 'in_progress' | 'completed';
}

export interface MaintenanceReport {
    id: number;
    busId: number;
    maintenanceType: string;
    description: string;
    partsUsed: string[];
    cost: number;
    mechanicId: number;
    date: string;
}

export interface DriverSchedule {
    id: number;
    driverId: number;
    busId: number;
    route: string;
    date: string;
    startTime: string;
    endTime: string;
    status: 'scheduled' | 'in_progress' | 'completed';
}

export interface BusStatus {
    total: number;
    inRoute: number;
    inMaintenance: number;
    available: number;
}

export interface BusStatusByModel {
    model: string;
    inRoute: number;
    inMaintenance: number;
    available: number;
} 