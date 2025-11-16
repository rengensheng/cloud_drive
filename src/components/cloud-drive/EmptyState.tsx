/**
 * 空状态占位组件
 */

import { motion } from 'framer-motion';
import { FolderOpen, Upload } from 'lucide-react';
import { Button } from '../ui/Button';

interface EmptyStateProps {
  type?: 'empty' | 'no-results';
  onUpload?: () => void;
}

export function EmptyState({ type = 'empty', onUpload }: EmptyStateProps) {
  if (type === 'no-results') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16 px-4"
      >
        <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center mb-4">
          <FolderOpen size={48} className="text-gray-400" strokeWidth={1.5} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          未找到文件
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">
          尝试调整搜索条件或筛选器
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 flex items-center justify-center mb-6"
      >
        <FolderOpen size={64} className="text-blue-500" strokeWidth={1.5} />
      </motion.div>

      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        文件夹为空
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm mb-6">
        开始上传文件，或创建新文件夹来组织您的内容
      </p>

      <Button
        variant="primary"
        size="lg"
        onClick={onUpload}
        className="flex items-center gap-2"
      >
        <Upload size={20} />
        上传文件
      </Button>
    </motion.div>
  );
}
