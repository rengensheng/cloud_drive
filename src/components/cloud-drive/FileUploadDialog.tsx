/**
 * 文件上传组件 - 拖拽上传 + 点击上传
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileImage, CheckCircle2, AlertCircle } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { uploadAPI } from '../../services/upload';
import { useToast } from '../Toast';

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface FileUploadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  folderId?: string;
}

export function FileUploadDialog({ isOpen, onClose, onSuccess, folderId }: FileUploadDialogProps) {
  const toast = useToast();
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件选择
  const handleFilesSelected = (files: FileList) => {
    const newFiles: UploadFile[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      progress: 0,
      status: 'pending',
    }));

    setUploadFiles((prev) => [...prev, ...newFiles]);
  };

  // 开始上传
  const handleStartUpload = async () => {
    const pendingFiles = uploadFiles.filter((f) => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setIsUploading(true);

    try {
      // 准备文件数组
      const filesToUpload = pendingFiles.map((uf) => uf.file);

      // 标记为上传中
      setUploadFiles((prev) =>
        prev.map((f) =>
          pendingFiles.find((pf) => pf.id === f.id)
            ? { ...f, status: 'uploading' as const }
            : f
        )
      );

      // 调用上传 API
      await uploadAPI.uploadFiles(filesToUpload, {
        folderId,
        onProgress: (progress) => {
          // 平均分配进度到每个文件
          const progressPerFile = progress.percentage / pendingFiles.length;
          setUploadFiles((prev) =>
            prev.map((f) => {
              if (pendingFiles.find((pf) => pf.id === f.id) && f.status === 'uploading') {
                return { ...f, progress: Math.min(progressPerFile, 100) };
              }
              return f;
            })
          );
        },
      });

      // 标记为成功
      setUploadFiles((prev) =>
        prev.map((f) =>
          pendingFiles.find((pf) => pf.id === f.id)
            ? { ...f, status: 'success' as const, progress: 100 }
            : f
        )
      );

      toast.success(`成功上传 ${pendingFiles.length} 个文件`);
      onSuccess?.();
    } catch (error: any) {
      // 标记为失败
      setUploadFiles((prev) =>
        prev.map((f) =>
          pendingFiles.find((pf) => pf.id === f.id)
            ? { ...f, status: 'error' as const, error: error.message }
            : f
        )
      );

      toast.error(error.message || '上传失败');
    } finally {
      setIsUploading(false);
    }
  };

  // 拖拽事件
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  // 点击上传
  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  // 移除文件
  const handleRemoveFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const allCompleted = uploadFiles.every((f) => f.status === 'success');
  const hasFiles = uploadFiles.length > 0;
  const hasPending = uploadFiles.some((f) => f.status === 'pending');

  const handleClose = () => {
    if (isUploading) {
      if (!confirm('文件正在上传中,确定要关闭吗?')) {
        return;
      }
    }
    setUploadFiles([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} size="lg">
      <div className="p-6">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            上传文件
          </h2>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <X size={20} className="text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* 拖拽上传区域 */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClickUpload}
          className={`
            relative border-2 border-dashed rounded-xl p-12
            transition-all cursor-pointer
            ${isDragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-slate-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-slate-800'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                handleFilesSelected(e.target.files);
              }
            }}
          />

          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={{
                scale: isDragging ? 1.1 : 1,
                y: isDragging ? -10 : 0,
              }}
              className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"
            >
              <Upload
                size={32}
                className="text-blue-600 dark:text-blue-400"
                strokeWidth={2}
              />
            </motion.div>

            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {isDragging ? '松开即可上传' : '拖拽文件到此处'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                或点击选择文件
              </p>
            </div>

            <p className="text-xs text-gray-400 dark:text-gray-500">
              支持所有文件类型,单个文件最大 2GB
            </p>
          </div>
        </div>

        {/* 上传列表 */}
        {hasFiles && (
          <div className="mt-6 space-y-2 max-h-64 overflow-y-auto">
            <AnimatePresence>
              {uploadFiles.map((uploadFile) => (
                <motion.div
                  key={uploadFile.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg"
                >
                  {/* 文件图标 */}
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                    <FileImage
                      size={20}
                      className="text-blue-600 dark:text-blue-400"
                    />
                  </div>

                  {/* 文件信息 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {uploadFile.file.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadFile.progress}%` }}
                          className="h-full bg-blue-500 rounded-full"
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {uploadFile.progress}%
                      </span>
                    </div>
                  </div>

                  {/* 状态图标 */}
                  <div className="shrink-0">
                    {uploadFile.status === 'success' && (
                      <CheckCircle2
                        size={20}
                        className="text-green-500"
                      />
                    )}
                    {uploadFile.status === 'error' && (
                      <AlertCircle size={20} className="text-red-500" />
                    )}
                    {uploadFile.status !== 'success' && (
                      <button
                        onClick={() => handleRemoveFile(uploadFile.id)}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700"
                      >
                        <X size={16} className="text-gray-500" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* 底部操作 */}
        <div className="mt-6 flex justify-between items-center gap-3">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {hasFiles && (
              <span>
                共 {uploadFiles.length} 个文件
                {hasPending && ` • ${uploadFiles.filter(f => f.status === 'pending').length} 个待上传`}
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleClose} disabled={isUploading}>
              {allCompleted ? '关闭' : '取消'}
            </Button>
            {hasPending && (
              <Button
                variant="primary"
                onClick={handleStartUpload}
                disabled={isUploading || !hasPending}
              >
                {isUploading ? '上传中...' : '开始上传'}
              </Button>
            )}
            {allCompleted && !hasPending && (
              <Button variant="primary" onClick={handleClose}>
                完成
              </Button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
