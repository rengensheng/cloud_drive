/**
 * 文件上传 API
 */

import { api, TokenManager } from './api';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadOptions {
  folderId?: string;
  onProgress?: (progress: UploadProgress) => void;
}

export interface UploadResponse {
  message: string;
  files: any[];
}

export const uploadAPI = {
  // 上传文件
  uploadFiles: async (
    files: File[],
    options?: UploadOptions
  ): Promise<UploadResponse> => {
    const formData = new FormData();

    // 添加文件
    files.forEach((file) => {
      formData.append('files', file);
    });

    // 添加文件夹ID (如果有)
    if (options?.folderId) {
      formData.append('folder_id', options.folderId);
    }

    const token = TokenManager.get();
    if (!token) {
      throw new Error('未登录');
    }

    // 使用 XMLHttpRequest 以支持进度监听
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      // 监听上传进度
      if (options?.onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress: UploadProgress = {
              loaded: e.loaded,
              total: e.total,
              percentage: Math.round((e.loaded / e.total) * 100),
            };
            options.onProgress?.(progress);
          }
        });
      }

      // 监听完成
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (error) {
            reject(new Error('解析响应失败'));
          }
        } else {
          try {
            const error = JSON.parse(xhr.responseText);
            reject(new Error(error.error || `上传失败 (${xhr.status})`));
          } catch {
            reject(new Error(`上传失败 (${xhr.status})`));
          }
        }
      });

      // 监听错误
      xhr.addEventListener('error', () => {
        reject(new Error('网络错误'));
      });

      // 监听取消
      xhr.addEventListener('abort', () => {
        reject(new Error('上传已取消'));
      });

      // 发送请求
      const API_BASE_URL =
        import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

      xhr.open('POST', `${API_BASE_URL}/upload`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  },
};
