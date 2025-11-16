package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type FileType string

const (
	FileTypeFolder   FileType = "folder"
	FileTypeImage    FileType = "image"
	FileTypeVideo    FileType = "video"
	FileTypeAudio    FileType = "audio"
	FileTypeDocument FileType = "document"
	FileTypeArchive  FileType = "archive"
	FileTypeCode     FileType = "code"
	FileTypeOther    FileType = "other"
)

type File struct {
	ID          uuid.UUID      `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	Name        string         `gorm:"not null" json:"name"`
	OriginalURL string         `json:"original_url,omitempty"`
	ThumbnailURL string        `json:"thumbnail_url,omitempty"`
	Type        FileType       `gorm:"type:varchar(20);not null" json:"type"`
	Size        int64          `gorm:"not null;default:0" json:"size"`
	Extension   string         `gorm:"type:varchar(20)" json:"extension"`
	MimeType    string         `gorm:"type:varchar(100)" json:"mime_type"`
	Path        string         `gorm:"not null" json:"path"`
	OwnerID     uuid.UUID      `gorm:"type:uuid;not null;index" json:"owner_id"`
	FolderID    *uuid.UUID     `gorm:"type:uuid;index" json:"folder_id"`
	IsFavorite  bool           `gorm:"default:false" json:"is_favorite"`
	IsShared    bool           `gorm:"default:false" json:"is_shared"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`

	// Relations
	Owner  User    `gorm:"foreignKey:OwnerID" json:"owner,omitempty"`
	Folder *Folder `gorm:"foreignKey:FolderID" json:"folder,omitempty"`
	Shares []Share `gorm:"foreignKey:FileID" json:"shares,omitempty"`
}

func (f *File) BeforeCreate(tx *gorm.DB) error {
	if f.ID == uuid.Nil {
		f.ID = uuid.New()
	}
	return nil
}
