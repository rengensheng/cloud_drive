package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type User struct {
	ID           uuid.UUID      `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	Email        string         `gorm:"uniqueIndex;not null" json:"email"`
	Username     string         `gorm:"uniqueIndex;not null" json:"username"`
	Password     string         `gorm:"not null" json:"-"`
	Avatar       string         `json:"avatar"`
	StorageUsed  int64          `gorm:"default:0" json:"storage_used"`
	StorageLimit int64          `gorm:"default:107374182400" json:"storage_limit"` // 100GB
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`

	// Relations
	Files   []File   `gorm:"foreignKey:OwnerID" json:"files,omitempty"`
	Folders []Folder `gorm:"foreignKey:OwnerID" json:"folders,omitempty"`
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID == uuid.Nil {
		u.ID = uuid.New()
	}
	return nil
}
