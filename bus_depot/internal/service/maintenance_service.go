package service

import (
	"bus_depot/internal/models"
	"bus_depot/internal/repository"
)


type MaintenanceService struct {
	repo *repository.MaintenanceRepository
}

func NewMaintenanceService(repo *repository.MaintenanceRepository) *MaintenanceService {
	return &MaintenanceService{repo: repo}
}

func (s *MaintenanceService) GetAllRequests() ([]models.MaintenanceRequest, error) {
	return s.repo.GetAllRequests()
}

func (s *MaintenanceService) CompleteRequest(id uint) error {
	return s.repo.CompleteRequest(id)
}

func (s *MaintenanceService) CreateReport(report *models.MaintenanceReport) error {
	return s.repo.CreateReport(report)
}

func (s *MaintenanceService) GetReportsByMaster(masterID uint) ([]models.MaintenanceReport, error) {
	return s.repo.GetReportsByMaster(masterID)
}
