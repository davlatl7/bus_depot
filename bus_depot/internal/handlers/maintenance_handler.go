package handlers

import (
	"bus_depot/internal/service"
	"bus_depot/internal/models"
	"github.com/gin-gonic/gin"
	"net/http"
	"strconv"
)

type MaintenanceHandler struct {
	service *service.MaintenanceService
}

func NewMaintenanceHandler(service *service.MaintenanceService) *MaintenanceHandler {
	return &MaintenanceHandler{service: service}
}

func (h *MaintenanceHandler) GetRequests(c *gin.Context) {
	requests, err := h.service.GetAllRequests()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить заявки"})
		return
	}
	c.JSON(http.StatusOK, requests)
}

func (h *MaintenanceHandler) CompleteRequest(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.CompleteRequest(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось завершить заявку"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Заявка завершена"})
}

func (h *MaintenanceHandler) CreateReport(c *gin.Context) {
	var report models.MaintenanceReport
	if err := c.ShouldBindJSON(&report); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Неверные данные"})
		return
	}
	if err := h.service.CreateReport(&report); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при создании отчета"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Отчет создан"})
}

func (h *MaintenanceHandler) GetReports(c *gin.Context) {
	masterID := c.MustGet("userID").(uint)
	reports, err := h.service.GetReportsByMaster(masterID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить отчеты"})
		return
	}
	c.JSON(http.StatusOK, reports)
}
func (h *MaintenanceHandler) CreateRequest(c *gin.Context)    { /* ... */ }
func (h *MaintenanceHandler) GetAllRequests(c *gin.Context)   { /* ... */ }
func (h *MaintenanceHandler) GetRequestByID(c *gin.Context)   { /* ... */ }
func (h *MaintenanceHandler) UpdateRequest(c *gin.Context)    { /* ... */ }
func (h *MaintenanceHandler) DeleteRequest(c *gin.Context)    { /* ... */ }
func (h *MaintenanceHandler) GetAllReports(c *gin.Context)    { /* ... */ }
func (h *MaintenanceHandler) GetReportByID(c *gin.Context)    { /* ... */ }
func (h *MaintenanceHandler) UpdateReport(c *gin.Context)     { /* ... */ }
func (h *MaintenanceHandler) DeleteReport(c *gin.Context)     { /* ... */ }