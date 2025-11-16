package handlers

import (
	"net/http"

	"cloud-drive-api/internal/database"
	"cloud-drive-api/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type FileHandler struct{}

func NewFileHandler() *FileHandler {
	return &FileHandler{}
}

type CreateFileRequest struct {
	Name       string           `json:"name" binding:"required"`
	Type       models.FileType  `json:"type" binding:"required"`
	Size       int64            `json:"size"`
	Extension  string           `json:"extension"`
	MimeType   string           `json:"mime_type"`
	Path       string           `json:"path" binding:"required"`
	FolderID   *uuid.UUID       `json:"folder_id"`
	Thumbnail  string           `json:"thumbnail"`
}

type UpdateFileRequest struct {
	Name       *string `json:"name"`
	IsFavorite *bool   `json:"is_favorite"`
	FolderID   *uuid.UUID `json:"folder_id"`
}

func (h *FileHandler) ListFiles(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	folderID := c.Query("folder_id")
	sortBy := c.DefaultQuery("sort_by", "name")
	sortOrder := c.DefaultQuery("sort_order", "asc")

	query := database.DB.Where("owner_id = ?", userID)

	// Filter by folder
	if folderID != "" {
		if folderID == "root" {
			query = query.Where("folder_id IS NULL")
		} else {
			fid, err := uuid.Parse(folderID)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid folder_id"})
				return
			}
			query = query.Where("folder_id = ?", fid)
		}
	}

	// Sorting
	orderClause := sortBy + " " + sortOrder
	query = query.Order(orderClause)

	var files []models.File
	if err := query.Find(&files).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch files"})
		return
	}

	c.JSON(http.StatusOK, files)
}

func (h *FileHandler) GetFile(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	var file models.File
	if err := database.DB.Where("id = ? AND owner_id = ?", fileID, userID).First(&file).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	c.JSON(http.StatusOK, file)
}

func (h *FileHandler) CreateFile(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	var req CreateFileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	file := models.File{
		Name:         req.Name,
		Type:         req.Type,
		Size:         req.Size,
		Extension:    req.Extension,
		MimeType:     req.MimeType,
		Path:         req.Path,
		OwnerID:      userID,
		FolderID:     req.FolderID,
		ThumbnailURL: req.Thumbnail,
	}

	if err := database.DB.Create(&file).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create file"})
		return
	}

	// Update user storage
	database.DB.Model(&models.User{}).Where("id = ?", userID).
		UpdateColumn("storage_used", database.DB.Raw("storage_used + ?", req.Size))

	c.JSON(http.StatusCreated, file)
}

func (h *FileHandler) UpdateFile(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	var req UpdateFileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := make(map[string]interface{})
	if req.Name != nil {
		updates["name"] = *req.Name
	}
	if req.IsFavorite != nil {
		updates["is_favorite"] = *req.IsFavorite
	}
	if req.FolderID != nil {
		updates["folder_id"] = *req.FolderID
	}

	result := database.DB.Model(&models.File{}).
		Where("id = ? AND owner_id = ?", fileID, userID).
		Updates(updates)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update file"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	var file models.File
	database.DB.First(&file, fileID)

	c.JSON(http.StatusOK, file)
}

func (h *FileHandler) DeleteFile(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	var file models.File
	if err := database.DB.Where("id = ? AND owner_id = ?", fileID, userID).First(&file).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	if err := database.DB.Delete(&file).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete file"})
		return
	}

	// Update user storage
	database.DB.Model(&models.User{}).Where("id = ?", userID).
		UpdateColumn("storage_used", database.DB.Raw("storage_used - ?", file.Size))

	c.JSON(http.StatusOK, gin.H{"message": "File deleted successfully"})
}

func (h *FileHandler) GetFavorites(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	var files []models.File
	if err := database.DB.Where("owner_id = ? AND is_favorite = ?", userID, true).
		Order("updated_at DESC").Find(&files).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch favorites"})
		return
	}

	c.JSON(http.StatusOK, files)
}

func (h *FileHandler) GetRecent(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	var files []models.File
	if err := database.DB.Where("owner_id = ?", userID).
		Order("updated_at DESC").Limit(20).Find(&files).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch recent files"})
		return
	}

	c.JSON(http.StatusOK, files)
}
