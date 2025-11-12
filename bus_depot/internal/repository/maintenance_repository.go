package repository
import (
	"bus_depot/internal/models"
	"gorm.io/gorm"
)

type MaintenanceRepository struct {
	db *gorm.DB
}

func NewMaintenanceRepository(db *gorm.DB) *MaintenanceRepository {
	return &MaintenanceRepository{db: db}
}

func (r *MaintenanceRepository) GetAllRequests() ([]models.MaintenanceRequest, error) {
	var requests []models.MaintenanceRequest
	err := r.db.Find(&requests).Error
	return requests, err
}

func (r *MaintenanceRepository) CompleteRequest(id uint) error {
	return r.db.Model(&models.MaintenanceRequest{}).Where("id = ?", id).Update("status", "completed").Error
}

func (r *MaintenanceRepository) CreateReport(report *models.MaintenanceReport) error {
	return r.db.Create(report).Error
}

func (r *MaintenanceRepository) GetReportsByMaster(masterID uint) ([]models.MaintenanceReport, error) {
	var reports []models.MaintenanceReport
	err := r.db.Where("master_id = ?", masterID).Find(&reports).Error
	return reports, err
}
