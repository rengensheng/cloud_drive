package handlers

import (
	"net/http"

	"cloud-drive-api/internal/database"
	"cloud-drive-api/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type FolderHandler struct{}

func NewFolderHandler() *FolderHandler {
	return &FolderHandler{}
}

type CreateFolderRequest struct {
	Name     string     `json:"name" binding:"required"`
	ParentID *uuid.UUID `json:"parent_id"`
}

func (h *FolderHandler) ListFolders(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	parentID := c.Query("parent_id")

	query := database.DB.Where("owner_id = ?", userID)

	if parentID != "" {
		if parentID == "root" {
			query = query.Where("parent_id IS NULL")
		} else {
			pid, err := uuid.Parse(parentID)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid parent_id"})
				return
			}
			query = query.Where("parent_id = ?", pid)
		}
	}

	var folders []models.Folder
	if err := query.Order("name ASC").Find(&folders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch folders"})
		return
	}

	c.JSON(http.StatusOK, folders)
}

func (h *FolderHandler) CreateFolder(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	var req CreateFolderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	path := "/" + req.Name
	if req.ParentID != nil {
		var parent models.Folder
		if err := database.DB.First(&parent, req.ParentID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Parent folder not found"})
			return
		}
		path = parent.Path + "/" + req.Name
	}

	folder := models.Folder{
		Name:     req.Name,
		Path:     path,
		OwnerID:  userID,
		ParentID: req.ParentID,
	}

	if err := database.DB.Create(&folder).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create folder"})
		return
	}

	c.JSON(http.StatusCreated, folder)
}

func (h *FolderHandler) DeleteFolder(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)
	folderID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid folder ID"})
		return
	}

	var folder models.Folder
	if err := database.DB.Where("id = ? AND owner_id = ?", folderID, userID).First(&folder).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Folder not found"})
		return
	}

	if err := database.DB.Delete(&folder).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete folder"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Folder deleted successfully"})
}
