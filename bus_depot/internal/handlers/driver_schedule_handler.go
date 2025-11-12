package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"bus_depot/internal/service"
)

type DriverScheduleHandler struct {
	service *service.DriverScheduleService
}

func NewDriverScheduleHandler(service *service.DriverScheduleService) *DriverScheduleHandler {
	return &DriverScheduleHandler{service: service}
}

func (h *DriverScheduleHandler) GetMySchedule(c *gin.Context) {
	driverID := c.GetUint("user_id")

	schedules, err := h.service.GetSchedulesByDriverID(driverID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при получении расписания"})
		return
	}
	c.JSON(http.StatusOK, schedules)
}
func (h *DriverScheduleHandler) CreateSchedule(c *gin.Context)      { /* ... */ }
func (h *DriverScheduleHandler) GetAllSchedules(c *gin.Context)     { /* ... */ }
func (h *DriverScheduleHandler) GetScheduleByID(c *gin.Context)     { /* ... */ }
func (h *DriverScheduleHandler) UpdateSchedule(c *gin.Context)      { /* ... */ }
func (h *DriverScheduleHandler) DeleteSchedule(c *gin.Context)      { /* ... */ }
func (h *DriverScheduleHandler) GetSchedulesByDriver(c *gin.Context){ /* ... */ }
func (h *DriverScheduleHandler) GetSchedulesByDate(c *gin.Context)  { /* ... */ }