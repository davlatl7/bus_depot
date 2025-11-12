package handlers

import (
	"bus_depot/internal/models"
	"bus_depot/internal/service"
	"github.com/gin-gonic/gin"
	"net/http"
	"strconv"
)
type Handlers struct {
    Auth            *AuthHandler
    Bus             *BusHandler
    User            *UserHandler
    Maintenance     *MaintenanceHandler
    DriverSchedule  *DriverScheduleHandler
}

type BusHandler struct {
	service *service.BusService
}

func NewBusHandler(service *service.BusService) *BusHandler {
	return &BusHandler{service: service}
}

func (h *BusHandler) CreateBus(c *gin.Context) {
	var bus models.Bus
	if err := c.ShouldBindJSON(&bus); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateBus(&bus); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при создании автобуса"})
		return
	}

	c.JSON(http.StatusCreated, bus)
}

func (h *BusHandler) GetAllBuses(c *gin.Context) {
	buses, err := h.service.GetAllBuses()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при получении списка автобусов"})
		return
	}

	c.JSON(http.StatusOK, buses)
}

func (h *BusHandler) GetBusByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Некорректный ID"})
		return
	}

	bus, err := h.service.GetBusByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Автобус не найден"})
		return
	}

	c.JSON(http.StatusOK, bus)
}

func (h *BusHandler) UpdateBus(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Некорректный ID"})
		return
	}

	var bus models.Bus
	if err := c.ShouldBindJSON(&bus); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	bus.ID = uint(id)
	if err := h.service.UpdateBus(&bus); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при обновлении автобуса"})
		return
	}

	c.JSON(http.StatusOK, bus)
}

func (h *BusHandler) DeleteBus(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Некорректный ID"})
		return
	}

	if err := h.service.DeleteBus(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при удалении автобуса"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Автобус удален"})
}

func (h *BusHandler) AssignDriver(c *gin.Context) {
	var input struct {
		DriverID uint `json:"driverId"`
	}
	busIDParam := c.Param("id")

	busID, err := strconv.ParseUint(busIDParam, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid bus ID"})
		return
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON"})
		return
	}

	err = h.service.AssignDriver(uint(busID), input.DriverID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось назначить водителя"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Водитель успешно назначен"})
}

func (h *BusHandler) AssignMechanic(c *gin.Context) {
	busIDParam := c.Param("id")
	busID, err := strconv.ParseUint(busIDParam, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid bus ID"})
		return
	}

	var input struct {
		MechanicID uint `json:"mechanicId"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
		return
	}

	err = h.service.AssignMechanic(uint(busID), input.MechanicID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to assign mechanic"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Mechanic assigned to bus"})
}

func (h *BusHandler) GetBusStatus(c *gin.Context) {
	status, err := h.service.GetBusStatus()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get bus status"})
		return
	}

	c.JSON(http.StatusOK, status)
}

func (h *BusHandler) GetBusStatusByModel(c *gin.Context) {
	status, err := h.service.GetBusStatusByModel()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get bus status by model"})
		return
	}

	c.JSON(http.StatusOK, status)
}




