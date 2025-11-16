package handlers

import (
	"net/http"

	"cloud-drive-api/internal/database"
	"cloud-drive-api/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type StorageHandler struct{}

func NewStorageHandler() *StorageHandler {
	return &StorageHandler{}
}

type StorageBreakdown struct {
	Images    int64 `json:"images"`
	Videos    int64 `json:"videos"`
	Documents int64 `json:"documents"`
	Others    int64 `json:"others"`
}

type StorageInfo struct {
	Used      int64             `json:"used"`
	Total     int64             `json:"total"`
	Breakdown StorageBreakdown  `json:"breakdown"`
}

func (h *StorageHandler) GetStorageInfo(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	var user models.User
	if err := database.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// Calculate breakdown by file type
	type FileTypeSize struct {
		Type models.FileType
		Size int64
	}

	var typeSizes []FileTypeSize
	database.DB.Model(&models.File{}).
		Select("type, SUM(size) as size").
		Where("owner_id = ?", userID).
		Group("type").
		Scan(&typeSizes)

	breakdown := StorageBreakdown{}
	for _, ts := range typeSizes {
		switch ts.Type {
		case models.FileTypeImage:
			breakdown.Images = ts.Size
		case models.FileTypeVideo:
			breakdown.Videos = ts.Size
		case models.FileTypeDocument:
			breakdown.Documents = ts.Size
		default:
			breakdown.Others += ts.Size
		}
	}

	info := StorageInfo{
		Used:      user.StorageUsed,
		Total:     user.StorageLimit,
		Breakdown: breakdown,
	}

	c.JSON(http.StatusOK, info)
}
