package handlers

import (
	"bus_depot/internal/models"
	"bus_depot/internal/service"
	"github.com/gin-gonic/gin"
	"net/http"
)

type ReportHandler struct {
	reportService *service.ReportService
}

func NewReportHandler(reportService *service.ReportService) *ReportHandler {
	return &ReportHandler{reportService: reportService}
}

func (h *ReportHandler) BusStatuses(c *gin.Context) {
	statuses, err := h.reportService.GetBusStatuses()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить состояния автобусов"})
		return
	}
	c.JSON(http.StatusOK, statuses)
}

func (h *ReportHandler) DriverSchedules(c *gin.Context) {
	schedules, err := h.reportService.GetDriverSchedules()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить расписание водителей"})
		return
	}
	c.JSON(http.StatusOK, schedules)
}

// BusStatusesByModel возвращает статусы автобусов сгруппированные по моделям
func (h *ReportHandler) BusStatusesByModel(c *gin.Context) {
	// Получаем автобусы из сервиса
	buses, err := h.reportService.GetBusStatuses()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить состояния автобусов"})
		return
	}

	// Группируем по моделям
	modelStats := make(map[string]*models.BusStatusByModel)
	
	for _, bus := range buses {
		if _, exists := modelStats[bus.Model1]; !exists {
			modelStats[bus.Model1] = &models.BusStatusByModel{
				Model:         bus.Model1,
				InRoute:       0,
				InMaintenance: 0,
				Available:     0,
				Total:         0,
			}
		}
		
		modelStats[bus.Model1].Total++
		
		switch bus.Status {
		case "в рейсе":
			modelStats[bus.Model1].InRoute++
		case "в ремонте":
			modelStats[bus.Model1].InMaintenance++
		case "свободен":
			modelStats[bus.Model1].Available++
		}
	}
	
	// Преобразуем map в массив для ответа
	result := make([]models.BusStatusByModel, 0, len(modelStats))
	for _, stats := range modelStats {
		result = append(result, *stats)
	}
	
	c.JSON(http.StatusOK, result)
}
