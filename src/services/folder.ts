/**
 * 文件夹 API
 */

import { api } from './api';

export interface Folder {
  id: string;
  name: string;
  path: string;
  owner_id: string;
  parent_id?: string;
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateFolderRequest {
  name: string;
  parent_id?: string;
}

export interface ListFoldersParams {
  parent_id?: string;
}

export const folderAPI = {
  // 获取文件夹列表
  list: async (params?: ListFoldersParams): Promise<Folder[]> => {
    const queryString = new URLSearchParams(
      Object.entries(params || {}).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();

    const url = queryString ? `/folders?${queryString}` : '/folders';
    return api.get<Folder[]>(url);
  },

  // 创建文件夹
  create: async (data: CreateFolderRequest): Promise<Folder> => {
    return api.post<Folder>('/folders', data);
  },

  // 删除文件夹
  delete: async (id: string): Promise<void> => {
    await api.delete(`/folders/${id}`);
  },
};
