package service

import (
	"bus_depot/internal/models"
	"bus_depot/internal/repository"
)

type BusService struct {
	repo *repository.BusRepository
}

func NewBusService(repo *repository.BusRepository) *BusService {
	return &BusService{repo: repo}
}

func (s *BusService) CreateBus(bus *models.Bus) error {
	return s.repo.Create(bus)
}

func (s *BusService) GetAllBuses() ([]models.Bus, error) {
	return s.repo.GetAll()
}

func (s *BusService) GetBusByID(id int) (*models.Bus, error) {
	return s.repo.GetByID(id)
}

func (s *BusService) UpdateBus(bus *models.Bus) error {
	return s.repo.Update(bus)
}

func (s *BusService) DeleteBus(id int) error {
	return s.repo.Delete(id)
}

func (s *BusService) AssignDriver(busID, driverID uint) error {
	bus, err := s.repo.GetByID(int(busID))
	if err != nil {
		return err
	}

	bus.DriverID = &driverID
	return s.repo.Update(bus)
}

func (s *BusService) AssignMechanic(busID, mechanicID uint) error {
	bus, err := s.repo.GetByID(int(busID))
	if err != nil {
		return err
	}

	bus.MechanicID = &mechanicID
	return s.repo.Update(bus)
}

func (s *BusService) GetBusStatus() (*models.BusStatus, error) {
	buses, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}

	status := &models.BusStatus{
		Total:         0,
		InRoute:        0,
		InMaintenance:  0,
		Available:      0,
	}

	for _, bus := range buses {
		status.Total++
		switch bus.Status {
		case "in_route":
			status.InRoute++
		case "maintenance":
			status.InMaintenance++
		case "available":
			status.Available++
		}
	}

	return status, nil
}

func (s *BusService) GetBusStatusByModel() ([]models.BusStatusByModel, error) {
	buses, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}

	modelStatus := make(map[string]*models.BusStatusByModel)

	for _, bus := range buses {
		status, exists := modelStatus[bus.Model1]
		if !exists {
			status = &models.BusStatusByModel{
				Model:          bus.Model1,
				InRoute:        0,
				InMaintenance:  0,
				Available:      0,
			}
			modelStatus[bus.Model1] = status
		}

		status.Total++
		switch bus.Status {
		case "in_route":
			status.InRoute++
		case "maintenance":
			status.InMaintenance++
		case "available":
			status.Available++
		}
	}

	result := make([]models.BusStatusByModel, 0, len(modelStatus))
	for _, status := range modelStatus {
		result = append(result, *status)
	}

	return result, nil
}




