package repository

import (
	"bus_depot/internal/models"
	"gorm.io/gorm"
)

type DriverScheduleRepository struct {
	db *gorm.DB
}

func NewDriverScheduleRepository(db *gorm.DB) *DriverScheduleRepository {
	return &DriverScheduleRepository{db: db}
}

func (r *DriverScheduleRepository) GetByDriverID(driverID uint) ([]models.DriverSchedule, error) {
	var schedules []models.DriverSchedule
	if err := r.db.Where("driver_id = ?", driverID).Find(&schedules).Error; err != nil {
		return nil, err
	}
	return schedules, nil
}
