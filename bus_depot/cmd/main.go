package main

import (
	"bus_depot/internal/handlers"
	"bus_depot/internal/middleware"
	"bus_depot/internal/models"
	"bus_depot/internal/repository"
	"bus_depot/internal/service"
	"bus_depot/pkg/db"
	"log"

	"github.com/gin-gonic/gin"
)

func main() {
	// Инициализация БД
	dbConn, err := db.InitDB()
	if err != nil {
		log.Fatalf("Ошибка инициализации БД: %v", err)
	}

	// Миграции
	err = dbConn.AutoMigrate(
		&models.User{},
		&models.Bus{},
		///&models.Trip{},
		&models.MaintenanceRequest{},
		&models.MaintenanceReport{},
		&models.DriverSchedule{},
	)
	if err != nil {
		log.Fatalf("Ошибка миграции: %v", err)
	}
	log.Println("✅ Миграция завершена")

	// Репозитории
	busRepo := repository.NewBusRepository(dbConn)
	userRepo := repository.NewUserRepository(dbConn)
	reportRepo := repository.NewReportRepository(dbConn)
	maintenanceRepo := repository.NewMaintenanceRepository(dbConn)

	// Сервисы
	busService := service.NewBusService(busRepo)
	userService := service.NewUserService(userRepo)
	authService := service.NewAuthService()
	reportService := service.NewReportService(reportRepo)
	maintenanceService := service.NewMaintenanceService(maintenanceRepo)

	// Хендлеры
	busHandler := handlers.NewBusHandler(busService)
	userHandler := handlers.NewUserHandler(userService)
	authHandler := handlers.NewAuthHandler(authService, userService)
	reportHandler := handlers.NewReportHandler(reportService)
	maintenanceHandler := handlers.NewMaintenanceHandler(maintenanceService)

	// Маршруты
	r := gin.Default()
	
	// CORS настройки
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// Группа /api
	api := r.Group("/api")

	// Авторизация - маршруты доступны без JWT
	authRoutes := api.Group("/auth")
	{
		authRoutes.POST("/register", authHandler.Register)
		authRoutes.POST("/login", authHandler.Login)
		authRoutes.GET("/me", middleware.AuthMiddleware(), authHandler.GetCurrentUser)
	}

	// Автобусы
	busRoutes := api.Group("/buses")
	{
		busRoutes.POST("/", busHandler.CreateBus)
		busRoutes.GET("/", busHandler.GetAllBuses)
		busRoutes.GET("/:id", busHandler.GetBusByID)
		busRoutes.PUT("/:id", busHandler.UpdateBus)
		busRoutes.DELETE("/:id", busHandler.DeleteBus)
		busRoutes.PUT("/:id/assign-driver", middleware.IsDirector(), busHandler.AssignDriver)
		//busRoutes.PUT("/:id/assign-master", middleware.IsDirector(), busHandler.AssignMasterToBus)
	}

	// Мастер
	maintenanceRoutes := api.Group("/maintenance", middleware.IsMaster())
	{
		maintenanceRoutes.GET("/requests", maintenanceHandler.GetRequests)
		maintenanceRoutes.PUT("/requests/:id/complete", maintenanceHandler.CompleteRequest)
		maintenanceRoutes.POST("/reports", maintenanceHandler.CreateReport)
		maintenanceRoutes.GET("/reports", maintenanceHandler.GetReports)
	}

// Отчёты (директор)
	reportRoutes := api.Group("/reports", middleware.IsDirector())
	{
		reportRoutes.GET("/bus-status", reportHandler.BusStatuses)
		reportRoutes.GET("/driver-schedule", reportHandler.DriverSchedules)
	}

	// Добавим маршруты для получения статусов автобусов, доступные без авторизации
	api.GET("/buses/status/model", reportHandler.BusStatusesByModel)
	api.GET("/buses/status", reportHandler.BusStatuses)

	driverScheduleRepo := repository.NewDriverScheduleRepository(dbConn)
	driverScheduleService := service.NewDriverScheduleService(driverScheduleRepo)
	driverScheduleHandler := handlers.NewDriverScheduleHandler(driverScheduleService)

// Водитель
	driverRoutes := api.Group("/driver", middleware.IsDriver())
{
	//driverRoutes.GET("/bus", busHandler.GetDriverBus)
	driverRoutes.GET("/schedule", driverScheduleHandler.GetMySchedule)
}

	// Пользователи (директор)
	userRoutes := api.Group("/users", middleware.IsDirector())
	{
		userRoutes.GET("/", userHandler.GetAllUsers)
		userRoutes.POST("/", userHandler.CreateUser)
		userRoutes.PUT("/:id", userHandler.UpdateUser)
		userRoutes.DELETE("/:id", userHandler.DeleteUser)
	}

	// Запуск сервера
	port := "8081"
	log.Printf("🚀 Сервер запущен на порту %s", port)
	err = r.Run(":" + port)
	if err != nil {
		log.Fatalf("Ошибка запуска сервера: %v", err)
	}
}
