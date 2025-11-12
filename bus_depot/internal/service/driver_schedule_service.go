package service

import (
	"bus_depot/internal/models"
	"bus_depot/internal/repository"
)

type DriverScheduleService struct {
	repo *repository.DriverScheduleRepository
}

func NewDriverScheduleService(repo *repository.DriverScheduleRepository) *DriverScheduleService {
	return &DriverScheduleService{repo: repo}
}

func (s *DriverScheduleService) GetSchedulesByDriverID(driverID uint) ([]models.DriverSchedule, error) {
	return s.repo.GetByDriverID(driverID)
}
