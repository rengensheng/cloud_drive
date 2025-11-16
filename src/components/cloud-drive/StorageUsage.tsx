/**
 * 存储空间使用情况组件
 */

import { motion } from 'framer-motion';
import { HardDrive, Image, Video, FileText, Package } from 'lucide-react';
import type { StorageInfo } from '../../data/mock-data';
import { formatFileSize } from '../../utils/file-helpers';

interface StorageUsageProps {
  storage: StorageInfo;
}

export function StorageUsage({ storage }: StorageUsageProps) {
  const usagePercent = (storage.used / storage.total) * 100;

  const breakdown = [
    { label: '图片', value: storage.breakdown.images, color: '#f43f5e', icon: Image },
    { label: '视频', value: storage.breakdown.videos, color: '#f59e0b', icon: Video },
    { label: '文档', value: storage.breakdown.documents, color: '#3b82f6', icon: FileText },
    { label: '其他', value: storage.breakdown.others, color: '#6b7280', icon: Package },
  ];

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
      {/* 标题 */}
      <div className="flex items-center gap-2 mb-4">
        <HardDrive size={20} className="text-gray-600 dark:text-gray-400" />
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          存储空间
        </h3>
      </div>

      {/* 进度条 */}
      <div className="mb-2">
        <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${usagePercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
          />
        </div>
      </div>

      {/* 使用量文字 */}
      <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
        已使用 {formatFileSize(storage.used)} / {formatFileSize(storage.total)}
        <span className="ml-1 font-medium text-gray-900 dark:text-gray-100">
          ({usagePercent.toFixed(1)}%)
        </span>
      </p>

      {/* 详细分解 */}
      <div className="space-y-2">
        {breakdown.map((item) => {
          const percent = (item.value / storage.used) * 100;
          const Icon = item.icon;

          return (
            <div key={item.label} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <Icon size={14} className="text-gray-500 shrink-0" />
              <span className="text-xs text-gray-600 dark:text-gray-400 flex-1">
                {item.label}
              </span>
              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                {formatFileSize(item.value)}
              </span>
              <span className="text-xs text-gray-500 w-10 text-right">
                {percent.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>

      {/* 升级提示 */}
      {usagePercent > 80 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg"
        >
          <p className="text-xs text-amber-800 dark:text-amber-300">
            存储空间即将用尽，考虑升级获取更多容量
          </p>
        </motion.div>
      )}
    </div>
  );
}
