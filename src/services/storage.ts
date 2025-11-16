/**
 * 存储空间 API
 */

import { api } from './api';

export interface StorageBreakdown {
  images: number;
  videos: number;
  documents: number;
  others: number;
}

export interface StorageInfo {
  used: number;
  total: number;
  breakdown: StorageBreakdown;
}

export const storageAPI = {
  // 获取存储空间信息
  getInfo: async (): Promise<StorageInfo> => {
    return api.get<StorageInfo>('/storage');
  },
};
