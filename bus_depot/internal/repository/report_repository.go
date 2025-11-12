package repository

import (
	"bus_depot/internal/models"
	"gorm.io/gorm"
)

type ReportRepository struct {
	db *gorm.DB
}

func NewReportRepository(db *gorm.DB) *ReportRepository {
	return &ReportRepository{db: db}
}

func (r *ReportRepository) FetchBusStatuses() ([]models.Bus, error) {
	var buses []models.Bus
	err := r.db.Preload("Driver").Find(&buses).Error
	return buses, err
}

func (r *ReportRepository) FetchDriverSchedules() ([]models.DriverSchedule, error) {
	var schedules []models.DriverSchedule
	err := r.db.Preload("Driver").Preload("Bus").Find(&schedules).Error
	return schedules, err
}

func (r *ReportRepository) GetBusStatuses() ([]models.BusStatusReport, error) {
    query := `
        SELECT status, COUNT(*) AS count
        FROM buses
        WHERE deleted_at IS NULL
        GROUP BY status;
    `

    var reports []models.BusStatusReport
    // Используем метод Model для указания работы с таблицей и добавляем Scan для заполнения структуры
    err := r.db.Model(&models.BusStatusReport{}).Raw(query).Scan(&reports).Error
    if err != nil {
        return nil, err
    }

    return reports, nil
}



