/**
 * 模拟数据生成器
 */

import type { FileItem } from '../types/file';
import { getFileType } from '../utils/file-helpers';

const fileNames = {
  folders: ['文档', '图片', '视频', '音乐', '项目', '备份', '归档', '工作文件'],
  images: ['风景照片.jpg', '人物肖像.png', '产品图.webp', '设计稿.jpg', '截图.png'],
  videos: ['会议录像.mp4', '教程视频.mov', '演示文稿.mp4', '活动记录.avi'],
  audio: ['播客节目.mp3', '音乐专辑.flac', '语音备忘.m4a', '有声书.mp3'],
  documents: ['项目方案.pdf', '年度报告.docx', '数据分析.xlsx', '演示文稿.pptx', '笔记.md'],
  archives: ['资料打包.zip', '代码备份.tar.gz', '文件集合.rar'],
  code: ['app.tsx', 'utils.ts', 'config.json', 'styles.css', 'main.py'],
};

function randomSize(type: string): number {
  const ranges: Record<string, [number, number]> = {
    folder: [0, 0],
    image: [100_000, 5_000_000],
    video: [10_000_000, 500_000_000],
    audio: [3_000_000, 50_000_000],
    document: [50_000, 10_000_000],
    archive: [1_000_000, 100_000_000],
    code: [1_000, 100_000],
    other: [10_000, 1_000_000],
  };
  const [min, max] = ranges[type] || [0, 1000];
  return Math.floor(Math.random() * (max - min) + min);
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

export function generateMockFiles(count: number = 20): FileItem[] {
  const files: FileItem[] = [];
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // 生成文件夹
  const folderCount = Math.min(5, Math.floor(count * 0.3));
  for (let i = 0; i < folderCount; i++) {
    const name = fileNames.folders[i % fileNames.folders.length];
    const createdAt = randomDate(monthAgo, now);
    files.push({
      id: `folder-${i}`,
      name,
      type: 'folder',
      size: 0,
      modifiedAt: randomDate(createdAt, now),
      createdAt,
      owner: '我',
      isShared: Math.random() > 0.7,
      isFavorite: Math.random() > 0.8,
      path: `/${name}`,
      itemCount: Math.floor(Math.random() * 50),
    });
  }

  // 生成文件
  const allFiles = [
    ...fileNames.images,
    ...fileNames.videos,
    ...fileNames.audio,
    ...fileNames.documents,
    ...fileNames.archives,
    ...fileNames.code,
  ];

  for (let i = folderCount; i < count; i++) {
    const name = allFiles[(i - folderCount) % allFiles.length];
    const type = getFileType(name);
    const createdAt = randomDate(monthAgo, now);
    const extension = name.split('.').pop() || '';

    files.push({
      id: `file-${i}`,
      name,
      type,
      size: randomSize(type),
      modifiedAt: randomDate(createdAt, now),
      createdAt,
      owner: Math.random() > 0.5 ? '我' : '协作者',
      isShared: Math.random() > 0.6,
      isFavorite: Math.random() > 0.8,
      path: `/${name}`,
      extension,
      mimeType: `${type}/${extension}`,
      thumbnail: type === 'image' ? `https://placehold.co/400x300/e0e7ff/3b82f6?text=${encodeURIComponent(name)}` : undefined,
    });
  }

  return files;
}

// 存储空间数据
export interface StorageInfo {
  used: number;
  total: number;
  breakdown: {
    images: number;
    videos: number;
    documents: number;
    others: number;
  };
}

export function generateMockStorage(): StorageInfo {
  const total = 107_374_182_400; // 100GB
  const used = Math.floor(total * 0.67); // 67% used

  return {
    used,
    total,
    breakdown: {
      images: Math.floor(used * 0.35),
      videos: Math.floor(used * 0.45),
      documents: Math.floor(used * 0.15),
      others: Math.floor(used * 0.05),
    },
  };
}
