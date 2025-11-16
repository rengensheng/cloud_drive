/**
 * 文件列表行组件 - 列表视图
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

interface FileListRowProps {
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

export function FileListRow({ file, onSelect, onOpen, isSelected }: FileListRowProps) {
  const Icon = fileIconMap[file.type];
  const iconColor = getFileIconColor(file.type);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
      className={`
        group flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer
        transition-colors border-2 border-transparent
        ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' : ''}
      `}
      onClick={() => onOpen?.(file)}
    >
      {/* 选择框 */}
      <div
        className="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0"
        style={{
          borderColor: isSelected ? '#3b82f6' : '#d1d5db',
          backgroundColor: isSelected ? '#3b82f6' : 'transparent',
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
            className="w-2 h-2 rounded-sm bg-white"
          />
        )}
      </div>

      {/* 文件图标 + 缩略图 */}
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center shrink-0 overflow-hidden">
        {file.thumbnail ? (
          <img
            src={file.thumbnail}
            alt={file.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <Icon size={20} strokeWidth={1.5} style={{ color: iconColor }} />
        )}
      </div>

      {/* 文件名 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {file.name}
          </span>
          {file.isFavorite && (
            <Star size={14} className="text-amber-500 fill-amber-500 shrink-0" />
          )}
          {file.isShared && (
            <Share2 size={14} className="text-blue-500 shrink-0" />
          )}
        </div>
      </div>

      {/* 所有者 */}
      <div className="w-24 shrink-0 hidden md:block">
        <span className="text-sm text-gray-600 dark:text-gray-400">{file.owner}</span>
      </div>

      {/* 文件大小 */}
      <div className="w-24 shrink-0 hidden lg:block">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {file.type === 'folder' ? `${file.itemCount} 项` : formatFileSize(file.size)}
        </span>
      </div>

      {/* 修改时间 */}
      <div className="w-32 shrink-0 hidden xl:block">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDateTime(file.modifiedAt)}
        </span>
      </div>

      {/* 操作按钮 */}
      <div className="shrink-0">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            // 打开操作菜单
          }}
        >
          <MoreVertical size={16} className="text-gray-600 dark:text-gray-400" />
        </motion.button>
      </div>
    </motion.div>
  );
}
