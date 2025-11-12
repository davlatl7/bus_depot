package models

import "gorm.io/gorm"

type User struct {
	gorm.Model	
	FullName string `json:"fullName"`
	Email    string `json:"email" gorm:"unique"`
	Phone    string `json:"phone"`
	Password string `json:"-"`
	Role     string `json:"role"` // director, driver, mechanic
	Status   string `json:"status"` // active, inactive
}

type Bus struct {
	gorm.Model	
	LicensePlate string `json:"licensePlate" gorm:"unique"`
	Model1       string `json:"model"`
	Year         int    `json:"year"`
	Status       string `json:"status"` // в рейсе, в ремонте, свободен
	DriverID     *uint  `json:"driverId"`
	Driver       *User  `gorm:"foreignKey:DriverID;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL"`
	MechanicID   *uint  `json:"mechanicId"`
	Mechanic     *User  `gorm:"foreignKey:MechanicID;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL"`
}

type DriverSchedule struct {
	gorm.Model
	DriverID  uint   `json:"driverId"`
	Driver    User   `gorm:"foreignKey:DriverID;references:ID"`
	BusID     uint   `json:"busId"`
	Bus       Bus    `gorm:"foreignKey:BusID;references:ID"`
	Route     string `json:"route"`
	Date      string `json:"date"`
	StartTime string `json:"startTime"`
	EndTime   string `json:"endTime"`
	Status    string `json:"status"` // в пути, запланировано
}

type MaintenanceRequest struct {
	gorm.Model
	ID          uint   `json:"id" gorm:"primaryKey"`
	BusID       uint   `json:"busId"`
	Bus         Bus    `json:"bus" gorm:"foreignKey:BusID;references:ID"`
	Problem     string `json:"problem"`
	DriverID    uint   `json:"driverId"`
	Driver      User   `json:"driver" gorm:"foreignKey:DriverID;references:ID"`
	MechanicID  *uint  `json:"mechanicId"`
	Mechanic    *User  `json:"mechanic" gorm:"foreignKey:MechanicID;references:ID"`
	Status      string `json:"status"` // в работе, завершено, ожидание
	CreatedAt   string `json:"createdAt"`
}

type MaintenanceReport struct {
	gorm.Model
	ID             uint    `json:"id" gorm:"primaryKey"`
	BusID          uint    `json:"busId"`
	Bus            Bus     `json:"bus" gorm:"foreignKey:BusID;references:ID"`
	MaintenanceType string  `json:"maintenanceType"`
	MechanicID     uint    `json:"mechanicId"`
	Mechanic       User    `json:"mechanic" gorm:"foreignKey:MechanicID;references:ID"`
	Date           string  `json:"date"`
	Cost           float64 `json:"cost"`
}

type BusStatus struct {
	Total         int `json:"total"`
	InRoute       int `json:"inRoute"`
	InMaintenance int `json:"inMaintenance"`
	Available     int `json:"available"`
}

type BusStatusByModel struct {
	Model         string `json:"model"`
	InRoute       int    `json:"inRoute"`
	InMaintenance int    `json:"inMaintenance"`
	Available     int    `json:"available"`
	Total         int    `json:"total"`
}

type BusStatusReport struct {
	Status string `json:"status"`
	Count  int    `json:"count"`
}
