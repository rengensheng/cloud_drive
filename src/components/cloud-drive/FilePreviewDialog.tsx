/**
 * 文件预览对话框
 */

import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  Share2,
  Star,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  File as FileIcon,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import type { FileItem } from '../../types/file';
import { formatFileSize, formatDateTime } from '../../utils/file-helpers';
import { useToast } from '../Toast';

interface FilePreviewDialogProps {
  file: FileItem | null;
  files: FileItem[];
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (direction: 'prev' | 'next') => void;
  onToggleFavorite?: (fileId: string) => void;
  onDelete?: (fileId: string) => void;
}

export function FilePreviewDialog({
  file,
  files,
  isOpen,
  onClose,
  onNavigate,
  onToggleFavorite,
  onDelete,
}: FilePreviewDialogProps) {
  const toast = useToast();
  const [zoom, setZoom] = useState(100);

  const currentIndex = file ? files.findIndex((f) => f.id === file.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < files.length - 1;

  // 获取预览URL
  const getPreviewUrl = () => {
    console.log("预览", file)
    if (!file) return '';
    // 如果有thumbnail,使用thumbnail (模拟数据)
    if (file.thumbnail) {
      return file.thumbnail;
    }
    // 否则使用后端预览API
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
    return `${API_BASE_URL}/files/${file.id}/preview`;
  };

  // 下载文件
  const handleDownload = () => {
    console.log("点击下载", file)
    if (!file) return;

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
    const downloadUrl = `${API_BASE_URL}/files/${file.id}/download`;

    // 创建隐藏的a标签触发下载
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file.name;

    // 添加认证token
    const token = localStorage.getItem('auth_token');
    if (token) {
      link.setAttribute('data-auth', token);
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('开始下载文件');
  };

  // 分享文件
  const handleShare = () => {
    // TODO: 实现分享功能
    toast.info('分享功能开发中...');
  };

  // 收藏/取消收藏
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!file) return;
    onToggleFavorite?.(file.id);
  };

  // 删除文件
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!file) return;

    if (!confirm(`确定要删除 "${file.name}" 吗?`)) {
      return;
    }

    onDelete?.(file.id);
    onClose(); // 删除后关闭预览
  };

  // 键盘导航
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'Escape':
        onClose();
        break;
      case 'ArrowLeft':
        if (hasPrev) onNavigate?.('prev');
        break;
      case 'ArrowRight':
        if (hasNext) onNavigate?.('next');
        break;
    }
  };

  // 注册键盘事件
  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown as any);
      return () => window.removeEventListener('keydown', handleKeyDown as any);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && file && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          />

          {/* 顶部工具栏 */}
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="absolute top-0 left-0 right-0 z-10 p-4"
          >
            <div className="flex items-center justify-between">
              {/* 文件信息 */}
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-white truncate">
                  {file.name}
                </h3>
                <p className="text-sm text-gray-300">
                  {formatFileSize(file.size)} • {formatDateTime(file.modifiedAt)}
                </p>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center gap-2 ml-4">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 flex items-center cursor-pointer justify-center rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors"
                  onClick={handleDownload}
                  title="下载"
                >
                  <Download size={20} className="text-white" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors"
                  onClick={handleShare}
                  title="分享"
                >
                  <Share2 size={20} className="text-white" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors"
                  onClick={handleToggleFavorite}
                  title={file.isFavorite ? '取消收藏' : '收藏'}
                >
                  <Star
                    size={20}
                    className={`text-white ${file.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
                  />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 hover:bg-red-500/50 backdrop-blur-sm transition-colors"
                  onClick={handleDelete}
                  title="删除"
                >
                  <Trash2 size={20} className="text-white" />
                </motion.button>

                <div className="w-px h-6 bg-white/20 mx-2" />

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors"
                  onClick={onClose}
                  title="关闭 (ESC)"
                >
                  <X size={20} className="text-white" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* 主内容区 */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative z-1 w-full h-full flex items-center justify-center p-20"
          >
            {/* 预览内容 */}
            {file.type === 'image' && (
              <motion.img
                key={file.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, scale: zoom / 100 }}
                src={getPreviewUrl()}
                alt={file.name}
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onError={(e) => {
                  console.log('e', e)
                  // 图片加载失败时显示占位符
                  // (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
                  toast.error('图片加载失败');
                }}
              />
            )}

            {file.type === 'video' && (
              <video
                controls
                autoPlay
                className="max-w-full max-h-full rounded-lg shadow-2xl"
                src={getPreviewUrl()}
              >
                您的浏览器不支持视频播放
              </video>
            )}

            {file.type === 'audio' && (
              <div className="w-full max-w-md p-8 bg-white/10 backdrop-blur-lg rounded-2xl">
                <div className="text-center mb-4">
                  <FileIcon size={64} className="text-white mx-auto mb-4" />
                  <h3 className="text-white text-lg font-semibold">{file.name}</h3>
                </div>
                <audio controls className="w-full" src={getPreviewUrl()}>
                  您的浏览器不支持音频播放
                </audio>
              </div>
            )}

            {file.type === 'document' && (
              <div className="w-full max-w-4xl h-full bg-white rounded-lg shadow-2xl p-8 overflow-auto">
                <div className="text-center text-gray-600">
                  <FileIcon size={64} className="mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">{file.name}</p>
                  <p className="text-sm">文档预览功能开发中...</p>
                  <button
                    onClick={handleDownload}
                    className="mt-4 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    下载查看
                  </button>
                </div>
              </div>
            )}

            {!['image', 'video', 'audio', 'document'].includes(file.type) && (
              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 rounded-2xl bg-white/10 backdrop-blur-lg flex items-center justify-center">
                  <FileIcon size={48} className="text-white" />
                </div>
                <p className="text-white text-lg">无法预览此文件</p>
                <button
                  onClick={handleDownload}
                  className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  下载文件
                </button>
              </div>
            )}
          </motion.div>

          {/* 图片缩放控制 */}
          {file.type === 'image' && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10"
            >
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-lg rounded-full">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setZoom(Math.max(25, zoom - 25))}
                  disabled={zoom <= 25}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ZoomOut size={18} className="text-white" />
                </motion.button>
                <span className="text-white text-sm font-medium min-w-[4rem] text-center">
                  {zoom}%
                </span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setZoom(Math.min(200, zoom + 25))}
                  disabled={zoom >= 200}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ZoomIn size={18} className="text-white" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 左右导航 */}
          {hasPrev && (
            <motion.button
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate?.('prev')}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-lg transition-colors"
              title="上一个 (←)"
            >
              <ChevronLeft size={24} className="text-white" />
            </motion.button>
          )}

          {hasNext && (
            <motion.button
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate?.('next')}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-lg transition-colors"
              title="下一个 (→)"
            >
              <ChevronRight size={24} className="text-white" />
            </motion.button>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
