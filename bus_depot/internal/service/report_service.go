package service

import (
	"bus_depot/internal/models"
	"bus_depot/internal/repository"
)

type ReportService struct {
	repo *repository.ReportRepository
}

func NewReportService(repo *repository.ReportRepository) *ReportService {
	return &ReportService{repo: repo}
}

func (s *ReportService) GetBusStatuses() ([]models.Bus, error) {
	return s.repo.FetchBusStatuses()
}

func (s *ReportService) GetDriverSchedules() ([]models.DriverSchedule, error) {
	return s.repo.FetchDriverSchedules()
}
