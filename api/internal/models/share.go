package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type SharePermission string

const (
	PermissionView     SharePermission = "view"
	PermissionDownload SharePermission = "download"
	PermissionEdit     SharePermission = "edit"
)

type Share struct {
	ID         uuid.UUID       `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	FileID     uuid.UUID       `gorm:"type:uuid;not null;index" json:"file_id"`
	OwnerID    uuid.UUID       `gorm:"type:uuid;not null;index" json:"owner_id"`
	ShareToken string          `gorm:"uniqueIndex;not null" json:"share_token"`
	Password   string          `json:"-"`
	Permission SharePermission `gorm:"type:varchar(20);default:'view'" json:"permission"`
	ExpiresAt  *time.Time      `json:"expires_at"`
	ViewCount  int             `gorm:"default:0" json:"view_count"`
	IsPublic   bool            `gorm:"default:true" json:"is_public"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`
	DeletedAt  gorm.DeletedAt  `gorm:"index" json:"deleted_at,omitempty"`

	// Relations
	File  File `gorm:"foreignKey:FileID" json:"file,omitempty"`
	Owner User `gorm:"foreignKey:OwnerID" json:"owner,omitempty"`
}

func (s *Share) BeforeCreate(tx *gorm.DB) error {
	if s.ID == uuid.Nil {
		s.ID = uuid.New()
	}
	if s.ShareToken == "" {
		s.ShareToken = uuid.New().String()[:8]
	}
	return nil
}

func (s *Share) IsExpired() bool {
	if s.ExpiresAt == nil {
		return false
	}
	return time.Now().After(*s.ExpiresAt)
}
