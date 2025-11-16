/**
 * 文件系统辅助函数
 */

import type { FileType } from '../types/file';

// 文件大小格式化
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

// 时间格式化
export function formatDateTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
  if (days > 0) return `${days}天前`;
  if (hours > 0) return `${hours}小时前`;
  if (minutes > 0) return `${minutes}分钟前`;
  return '刚刚';
}

// 根据文件扩展名获取文件类型
export function getFileType(fileName: string): FileType {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
  const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'];
  const audioExts = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a'];
  const documentExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md'];
  const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'];
  const codeExts = ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'php', 'html', 'css', 'json', 'xml'];

  if (imageExts.includes(ext)) return 'image';
  if (videoExts.includes(ext)) return 'video';
  if (audioExts.includes(ext)) return 'audio';
  if (documentExts.includes(ext)) return 'document';
  if (archiveExts.includes(ext)) return 'archive';
  if (codeExts.includes(ext)) return 'code';

  return 'other';
}

// 获取文件图标颜色
export function getFileIconColor(type: FileType): string {
  const colorMap: Record<FileType, string> = {
    folder: '#8b5cf6',    // purple
    image: '#f43f5e',     // rose
    video: '#f59e0b',     // amber
    audio: '#06b6d4',     // cyan
    document: '#3b82f6',  // blue
    archive: '#6b7280',   // gray
    code: '#10b981',      // green
    other: '#9ca3af',     // gray-400
  };
  return colorMap[type];
}

// 获取缩略图占位符
export function getFileThumbnail(type: FileType, name: string): string | undefined {
  // 实际项目中这里会返回真实的缩略图URL
  if (type === 'image') {
    // 使用placeholder服务
    return `https://placehold.co/400x300/e0e7ff/3b82f6?text=${encodeURIComponent(name)}`;
  }
  return undefined;
}
