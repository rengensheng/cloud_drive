/**
 * 文件系统类型定义
 */

export type FileType = 'folder' | 'image' | 'video' | 'audio' | 'document' | 'archive' | 'code' | 'other';

export interface FileItem {
  id: string;
  name: string;
  type: FileType;
  size: number;
  modifiedAt: Date;
  createdAt: Date;
  owner: string;
  isShared: boolean;
  isFavorite: boolean;
  isSelected?: boolean;
  path: string;
  thumbnail?: string;
  // 文件夹特有
  itemCount?: number;
  // 文件特有
  extension?: string;
  mimeType?: string;
}

export interface BreadcrumbItem {
  id: string;
  name: string;
  path: string;
}

export type ViewMode = 'grid' | 'list';
export type SortBy = 'name' | 'size' | 'modifiedAt' | 'type';
export type SortOrder = 'asc' | 'desc';

export interface FileViewState {
  viewMode: ViewMode;
  sortBy: SortBy;
  sortOrder: SortOrder;
  selectedIds: string[];
}
