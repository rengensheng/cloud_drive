package handlers

import (
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"cloud-drive-api/internal/config"
	"cloud-drive-api/internal/database"
	"cloud-drive-api/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type UploadHandler struct {
	cfg *config.Config
}

func NewUploadHandler(cfg *config.Config) *UploadHandler {
	return &UploadHandler{cfg: cfg}
}

type UploadResponse struct {
	File    *models.File `json:"file"`
	Message string       `json:"message"`
}

func (h *UploadHandler) UploadFile(c *gin.Context) {
	userID := c.MustGet("userID").(uuid.UUID)

	// 获取表单数据
	form, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to parse form"})
		return
	}

	files := form.File["files"]
	if len(files) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No files uploaded"})
		return
	}

	folderIDStr := c.PostForm("folder_id")
	var folderID *uuid.UUID
	if folderIDStr != "" && folderIDStr != "null" {
		fid, err := uuid.Parse(folderIDStr)
		if err == nil {
			folderID = &fid
		}
	}

	// 确保存储目录存在
	userStorageDir := filepath.Join(h.cfg.Storage.Path, userID.String())
	if err := os.MkdirAll(userStorageDir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create storage directory"})
		return
	}

	var uploadedFiles []models.File
	var totalSize int64

	// 处理每个文件
	for _, fileHeader := range files {
		// 检查文件大小
		if fileHeader.Size > h.cfg.Storage.MaxFileSize {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": fmt.Sprintf("File %s exceeds maximum size limit", fileHeader.Filename),
			})
			return
		}

		// 生成唯一文件名
		ext := filepath.Ext(fileHeader.Filename)
		nameWithoutExt := strings.TrimSuffix(fileHeader.Filename, ext)
		uniqueFileName := fmt.Sprintf("%s_%s%s", nameWithoutExt, uuid.New().String()[:8], ext)
		filePath := filepath.Join(userStorageDir, uniqueFileName)

		// 保存文件到磁盘
		if err := saveUploadedFile(fileHeader, filePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": fmt.Sprintf("Failed to save file %s", fileHeader.Filename),
			})
			return
		}

		// 确定文件类型
		fileType := getFileTypeFromExtension(ext)

		// 创建数据库记录
		file := models.File{
			Name:      fileHeader.Filename,
			Type:      fileType,
			Size:      fileHeader.Size,
			Extension: ext,
			MimeType:  fileHeader.Header.Get("Content-Type"),
			Path:      filePath,
			OwnerID:   userID,
			FolderID:  folderID,
		}

		// 如果是图片,生成缩略图URL (简化版,实际应该生成真实缩略图)
		if fileType == models.FileTypeImage {
			file.ThumbnailURL = fmt.Sprintf("/api/files/%s/thumbnail", file.ID)
		}

		if err := database.DB.Create(&file).Error; err != nil {
			// 如果数据库保存失败,删除已保存的文件
			os.Remove(filePath)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file record"})
			return
		}

		uploadedFiles = append(uploadedFiles, file)
		totalSize += fileHeader.Size
	}

	// 更新用户存储使用量
	database.DB.Model(&models.User{}).Where("id = ?", userID).
		UpdateColumn("storage_used", database.DB.Raw("storage_used + ?", totalSize))

	c.JSON(http.StatusCreated, gin.H{
		"message": fmt.Sprintf("Successfully uploaded %d files", len(uploadedFiles)),
		"files":   uploadedFiles,
	})
}

// 下载文件
func (h *UploadHandler) DownloadFile(c *gin.Context) {
	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	var file models.File
	if err := database.DB.Where("id = ?", fileID).First(&file).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	// 检查文件是否存在
	if _, err := os.Stat(file.Path); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found on disk"})
		return
	}

	c.FileAttachment(file.Path, file.Name)
}

// 预览文件 (用于图片等)
func (h *UploadHandler) PreviewFile(c *gin.Context) {
	fileID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file ID"})
		return
	}

	var file models.File
	if err := database.DB.Where("id = ?", fileID).First(&file).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
		return
	}

	// 检查文件是否存在
	if _, err := os.Stat(file.Path); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "File not found on disk"})
		return
	}

	c.File(file.Path)
}

// 辅助函数: 保存上传的文件
func saveUploadedFile(file *multipart.FileHeader, dst string) error {
	src, err := file.Open()
	if err != nil {
		return err
	}
	defer src.Close()

	out, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer out.Close()

	_, err = io.Copy(out, src)
	return err
}

// 辅助函数: 根据扩展名判断文件类型
func getFileTypeFromExtension(ext string) models.FileType {
	ext = strings.ToLower(ext)

	imageExts := map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true, ".svg": true}
	videoExts := map[string]bool{".mp4": true, ".avi": true, ".mov": true, ".wmv": true, ".flv": true, ".webm": true}
	audioExts := map[string]bool{".mp3": true, ".wav": true, ".ogg": true, ".flac": true, ".aac": true}
	documentExts := map[string]bool{".pdf": true, ".doc": true, ".docx": true, ".xls": true, ".xlsx": true, ".ppt": true, ".pptx": true, ".txt": true, ".md": true}
	archiveExts := map[string]bool{".zip": true, ".rar": true, ".7z": true, ".tar": true, ".gz": true}
	codeExts := map[string]bool{".js": true, ".ts": true, ".py": true, ".java": true, ".go": true, ".html": true, ".css": true, ".json": true}

	if imageExts[ext] {
		return models.FileTypeImage
	}
	if videoExts[ext] {
		return models.FileTypeVideo
	}
	if audioExts[ext] {
		return models.FileTypeAudio
	}
	if documentExts[ext] {
		return models.FileTypeDocument
	}
	if archiveExts[ext] {
		return models.FileTypeArchive
	}
	if codeExts[ext] {
		return models.FileTypeCode
	}

	return models.FileTypeOther
}
