package handlers

import (
	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine, handlers *Handlers) {
	// Auth routes
	auth := r.Group("/api/auth")
	{
		auth.POST("/login", handlers.Auth.Login)
		auth.GET("/me", handlers.Auth.GetCurrentUser)
	}

	// Bus routes
	buses := r.Group("/buses")
	{
		buses.POST("", handlers.Bus.CreateBus)
		buses.GET("", handlers.Bus.GetAllBuses)
		buses.GET("/:id", handlers.Bus.GetBusByID)
		buses.PUT("/:id", handlers.Bus.UpdateBus)
		buses.DELETE("/:id", handlers.Bus.DeleteBus)
		buses.POST("/:id/driver", handlers.Bus.AssignDriver)
		buses.POST("/:id/mechanic", handlers.Bus.AssignMechanic)
		buses.GET("/status", handlers.Bus.GetBusStatus)
		buses.GET("/status/by-model", handlers.Bus.GetBusStatusByModel)
	}

	// User routes
	users := r.Group("/api/users")
	{
		users.POST("", handlers.User.CreateUser)
		users.GET("", handlers.User.GetAllUsers)
		users.GET("/:id", handlers.User.GetUserByID)
		users.PUT("/:id", handlers.User.UpdateUser)
		users.DELETE("/:id", handlers.User.DeleteUser)
	}

	// Maintenance request routes
	maintenance := r.Group("/maintenance")
	{
		requests := maintenance.Group("/requests")
		{
			requests.POST("", handlers.Maintenance.CreateRequest)
			requests.GET("", handlers.Maintenance.GetAllRequests)
			requests.GET("/:id", handlers.Maintenance.GetRequestByID)
			requests.PUT("/:id", handlers.Maintenance.UpdateRequest)
			requests.DELETE("/:id", handlers.Maintenance.DeleteRequest)
		}

		reports := maintenance.Group("/reports")
		{
			reports.POST("", handlers.Maintenance.CreateReport)
			reports.GET("", handlers.Maintenance.GetAllReports)
			reports.GET("/:id", handlers.Maintenance.GetReportByID)
			reports.PUT("/:id", handlers.Maintenance.UpdateReport)
			reports.DELETE("/:id", handlers.Maintenance.DeleteReport)
		}
	}

	// Driver schedule routes
	schedules := r.Group("/api/driver-schedules")
	{
		schedules.POST("", handlers.DriverSchedule.CreateSchedule)
		schedules.GET("", handlers.DriverSchedule.GetAllSchedules)
		schedules.GET("/:id", handlers.DriverSchedule.GetScheduleByID)
		schedules.PUT("/:id", handlers.DriverSchedule.UpdateSchedule)
		schedules.DELETE("/:id", handlers.DriverSchedule.DeleteSchedule)
		schedules.GET("/driver/:driverId", handlers.DriverSchedule.GetSchedulesByDriver)
		schedules.GET("/date/:date", handlers.DriverSchedule.GetSchedulesByDate)
	}
}
