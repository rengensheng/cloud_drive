/**
 * 文件/文件夹卡片组件 - 网格视图
 */

import { motion } from 'framer-motion';
import {
  Folder,
  FileImage,
  FileVideo,
  FileAudio,
  FileText,
  FileArchive,
  FileCode,
  File,
  Star,
  Share2,
  MoreVertical,
} from 'lucide-react';
import type { FileItem } from '../../types/file';
import { formatFileSize, formatDateTime, getFileIconColor } from '../../utils/file-helpers';

interface FileCardProps {
  file: FileItem;
  onSelect?: (id: string) => void;
  onOpen?: (file: FileItem) => void;
  isSelected?: boolean;
}

const fileIconMap = {
  folder: Folder,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  document: FileText,
  archive: FileArchive,
  code: FileCode,
  other: File,
};

export function FileCard({ file, onSelect, onOpen, isSelected }: FileCardProps) {
  const Icon = fileIconMap[file.type];
  const iconColor = getFileIconColor(file.type);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`
        group relative rounded-lg bg-white dark:bg-slate-800
        border-2 transition-all cursor-pointer overflow-hidden
        hover:shadow-lg
        ${isSelected
          ? 'border-blue-500 shadow-md shadow-blue-100 dark:shadow-blue-900/30'
          : 'border-gray-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-700'
        }
      `}
      onClick={() => onOpen?.(file)}
    >
      {/* 选择框 */}
      <div className="absolute top-3 left-3 z-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: isSelected ? 1 : 0 }}
          whileHover={{ scale: 1 }}
          className="w-5 h-5 rounded border-2 bg-white dark:bg-slate-700 flex items-center justify-center cursor-pointer"
          style={{
            borderColor: isSelected ? '#3b82f6' : '#d1d5db',
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(file.id);
          }}
        >
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-3 h-3 rounded-sm bg-blue-500"
            />
          )}
        </motion.div>
      </div>

      {/* 缩略图/图标区域 */}
      <div className="aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center relative overflow-hidden">
        {file.thumbnail ? (
          <img
            src={file.thumbnail}
            alt={file.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center">
            <Icon size={48} strokeWidth={1.5} style={{ color: iconColor }} />
            {file.type === 'folder' && file.itemCount !== undefined && (
              <span className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {file.itemCount} 项
              </span>
            )}
          </div>
        )}

        {/* 悬浮操作按钮 */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation();
              // 快速操作
            }}
          >
            <MoreVertical size={16} className="text-gray-700 dark:text-gray-300" />
          </motion.button>
        </div>
      </div>

      {/* 文件信息 */}
      <div className="p-3">
        <div className="flex items-start gap-2 mb-1">
          {/* 文件名 */}
          <h3 className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {file.name}
          </h3>

          {/* 标记图标 */}
          <div className="flex items-center gap-1 shrink-0">
            {file.isFavorite && (
              <Star size={14} className="text-amber-500 fill-amber-500" />
            )}
            {file.isShared && (
              <Share2 size={14} className="text-blue-500" />
            )}
          </div>
        </div>

        {/* 元信息 */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{file.type === 'folder' ? '文件夹' : formatFileSize(file.size)}</span>
          <span>{formatDateTime(file.modifiedAt)}</span>
        </div>
      </div>
    </motion.div>
  );
}
