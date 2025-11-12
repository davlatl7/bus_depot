import React, { useEffect, useState } from 'react';
import { SelectChangeEvent } from '@mui/material';
import { userApi } from '../services/api';

interface User {
  id?: number;
  ID?: number;
  fullName?: string;
  role: string;
}

const BusForm: React.FC = () => {
  const [drivers, setDrivers] = useState<User[]>([]);
  const [mechanics, setMechanics] = useState<User[]>([]);
  const [formData, setFormData] = useState({
    driverId: null as number | null,
    mechanicId: null as number | null,
    driver: null as { id: number, fullName: string, role: string } | null,
    mechanic: null as { id: number, fullName: string, role: string } | null
  });

  // Загрузка списка водителей и мастеров
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Получаем список всех водителей
        const driversResponse = await userApi.getDrivers();
        console.log('Drivers response:', driversResponse.data);
        
        // Проверяем, что данные - массив
        const driversResponseData = Array.isArray(driversResponse.data) ? driversResponse.data : [];
        
        // Фильтруем только водителей
        const driversData = driversResponseData.filter((user: User) => user.role === 'driver');
        console.log('Filtered drivers:', driversData);
        
        // Получаем список всех мастеров
        const mechanicsResponse = await userApi.getMechanics();
        console.log('Mechanics response:', mechanicsResponse.data);
        
        // Проверяем, что данные - массив
        const mechanicsResponseData = Array.isArray(mechanicsResponse.data) ? mechanicsResponse.data : [];
        
        // Фильтруем только мастеров
        const mechanicsData = mechanicsResponseData.filter((user: User) => user.role === 'mechanic');
        console.log('Filtered mechanics:', mechanicsData);
        
        setDrivers(driversData);
        setMechanics(mechanicsData);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, []);

  // Обработчик изменения водителя
  const handleDriverChange = (event: SelectChangeEvent<number | string | null>) => {
    const driverId = event.target.value === '' ? null : Number(event.target.value);
    console.log('Selected driver ID:', driverId);
    
    // Находим выбранного водителя в списке
    const selectedDriver = drivers.find(driver => {
      const id = driver.id || driver.ID;
      return id === driverId;
    });
    
    console.log('Selected driver:', selectedDriver);
    
    // Обновляем данные формы
    setFormData({
      ...formData,
      driverId: driverId,
      driver: driverId ? {
        id: selectedDriver?.id || selectedDriver?.ID || driverId,
        fullName: selectedDriver?.fullName || 'Водитель',
        role: 'driver'
      } : null
    });
  };

  // Обработчик изменения мастера
  const handleMechanicChange = (event: SelectChangeEvent<number | string | null>) => {
    const mechanicId = event.target.value === '' ? null : Number(event.target.value);
    console.log('Selected mechanic ID:', mechanicId);
    
    // Находим выбранного мастера в списке
    const selectedMechanic = mechanics.find(mechanic => {
      const id = mechanic.id || mechanic.ID;
      return id === mechanicId;
    });
    
    console.log('Selected mechanic:', selectedMechanic);
    
    // Обновляем данные формы
    setFormData({
      ...formData,
      mechanicId: mechanicId,
      mechanic: mechanicId ? {
        id: selectedMechanic?.id || selectedMechanic?.ID || mechanicId,
        fullName: selectedMechanic?.fullName || 'Мастер',
        role: 'mechanic'
      } : null
    });
  };

  return (
    <div>
      {/* Render your form components here */}
    </div>
  );
};

export default BusForm; 