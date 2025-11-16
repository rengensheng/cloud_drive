package main

import (
	"log"

	"cloud-drive-api/internal/config"
	"cloud-drive-api/internal/database"
	"cloud-drive-api/internal/handlers"
	"cloud-drive-api/internal/middleware"

	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Set Gin mode
	gin.SetMode(cfg.Server.GinMode)

	// Connect to database
	if err := database.Connect(cfg); err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Initialize Gin router
	r := gin.Default()

	// Apply middleware
	r.Use(middleware.CORSMiddleware())

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(cfg)
	fileHandler := handlers.NewFileHandler()
	folderHandler := handlers.NewFolderHandler()
	storageHandler := handlers.NewStorageHandler()
	uploadHandler := handlers.NewUploadHandler(cfg)

	// Public routes
	auth := r.Group("/api/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
	}

	// Public file access (no auth required for preview/download)
	publicFiles := r.Group("/api/files")
	{
		publicFiles.GET("/:id/preview", uploadHandler.PreviewFile)
		publicFiles.GET("/:id/download", uploadHandler.DownloadFile)
	}

	// Protected routes
	api := r.Group("/api")
	api.Use(middleware.AuthMiddleware(cfg))
	{
		// User profile
		api.GET("/profile", authHandler.GetProfile)

		// Files
		files := api.Group("/files")
		{
			files.GET("", fileHandler.ListFiles)
			files.GET("/favorites", fileHandler.GetFavorites)
			files.GET("/recent", fileHandler.GetRecent)
			files.GET("/:id", fileHandler.GetFile)
			files.POST("", fileHandler.CreateFile)
			files.PUT("/:id", fileHandler.UpdateFile)
			files.DELETE("/:id", fileHandler.DeleteFile)
		}

		// Upload
		api.POST("/upload", uploadHandler.UploadFile)

		// Folders
		folders := api.Group("/folders")
		{
			folders.GET("", folderHandler.ListFolders)
			folders.POST("", folderHandler.CreateFolder)
			folders.DELETE("/:id", folderHandler.DeleteFolder)
		}

		// Storage
		api.GET("/storage", storageHandler.GetStorageInfo)
	}

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
		})
	})

	// Start server
	addr := ":" + cfg.Server.Port
	log.Printf("Server starting on %s", addr)
	if err := r.Run(addr); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
