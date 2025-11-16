/**
 * 文件 API
 */

import { api } from './api';
import type { FileItem as FrontendFileItem } from '../types/file';

export interface BackendFile {
  id: string;
  name: string;
  original_url?: string;
  thumbnail_url?: string;
  type: string;
  size: number;
  extension?: string;
  mime_type?: string;
  path: string;
  owner_id: string;
  folder_id?: string;
  is_favorite: boolean;
  is_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListFilesParams {
  folder_id?: string;
  sort_by?: 'name' | 'size' | 'updated_at' | 'type';
  sort_order?: 'asc' | 'desc';
}

export interface CreateFileRequest {
  name: string;
  type: string;
  size: number;
  extension?: string;
  mime_type?: string;
  path: string;
  folder_id?: string;
  thumbnail?: string;
}

export interface UpdateFileRequest {
  name?: string;
  is_favorite?: boolean;
  folder_id?: string;
}

// 将后端文件格式转换为前端格式
function transformBackendFile(backendFile: BackendFile): FrontendFileItem {
  return {
    id: backendFile.id,
    name: backendFile.name,
    type: backendFile.type as any,
    size: backendFile.size,
    modifiedAt: new Date(backendFile.updated_at),
    createdAt: new Date(backendFile.created_at),
    owner: '我', // TODO: 从 owner_id 获取
    isShared: backendFile.is_shared,
    isFavorite: backendFile.is_favorite,
    path: backendFile.path,
    thumbnail: backendFile.thumbnail_url,
    extension: backendFile.extension,
    mimeType: backendFile.mime_type,
  };
}

export const fileAPI = {
  // 获取文件列表
  list: async (params?: ListFilesParams): Promise<FrontendFileItem[]> => {
    const queryString = new URLSearchParams(
      Object.entries(params || {}).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();

    const url = queryString ? `/files?${queryString}` : '/files';
    const files = await api.get<BackendFile[]>(url);
    return files.map(transformBackendFile);
  },

  // 获取单个文件
  get: async (id: string): Promise<FrontendFileItem> => {
    const file = await api.get<BackendFile>(`/files/${id}`);
    return transformBackendFile(file);
  },

  // 创建文件
  create: async (data: CreateFileRequest): Promise<FrontendFileItem> => {
    const file = await api.post<BackendFile>('/files', data);
    return transformBackendFile(file);
  },

  // 更新文件
  update: async (id: string, data: UpdateFileRequest): Promise<FrontendFileItem> => {
    const file = await api.put<BackendFile>(`/files/${id}`, data);
    return transformBackendFile(file);
  },

  // 删除文件
  delete: async (id: string): Promise<void> => {
    await api.delete(`/files/${id}`);
  },

  // 获取收藏的文件
  getFavorites: async (): Promise<FrontendFileItem[]> => {
    const files = await api.get<BackendFile[]>('/files/favorites');
    return files.map(transformBackendFile);
  },

  // 获取最近文件
  getRecent: async (): Promise<FrontendFileItem[]> => {
    const files = await api.get<BackendFile[]>('/files/recent');
    return files.map(transformBackendFile);
  },
};
