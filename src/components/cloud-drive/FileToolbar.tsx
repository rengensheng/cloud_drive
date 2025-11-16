/**
 * 文件浏览工具栏
 */

import { motion } from 'framer-motion';
import { Grid3x3, List, ArrowUpDown, Search, Filter, Upload, FolderPlus } from 'lucide-react';
import type { ViewMode, SortBy, SortOrder } from '../../types/file';
import { Button } from '../ui/Button';

interface FileToolbarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSortChange: (sortBy: SortBy, sortOrder: SortOrder) => void;
  selectedCount: number;
  onUpload?: () => void;
  onCreateFolder?: () => void;
}

const sortOptions = [
  { value: 'name' as const, label: '名称' },
  { value: 'modifiedAt' as const, label: '修改时间' },
  { value: 'size' as const, label: '大小' },
  { value: 'type' as const, label: '类型' },
];

export function FileToolbar({
  viewMode,
  onViewModeChange,
  sortBy,
  sortOrder,
  onSortChange,
  selectedCount,
  onUpload,
  onCreateFolder,
}: FileToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
      {/* 左侧 - 主操作 */}
      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="md"
          onClick={onUpload}
          className="flex items-center gap-2"
        >
          <Upload size={18} />
          <span className="hidden sm:inline">上传</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={onCreateFolder}
          className="flex items-center gap-2"
        >
          <FolderPlus size={18} />
          <span className="hidden sm:inline">新建文件夹</span>
        </Button>

        {selectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ml-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-sm text-blue-700 dark:text-blue-300"
          >
            已选择 {selectedCount} 项
          </motion.div>
        )}
      </div>

      {/* 右侧 - 视图控制 */}
      <div className="flex items-center gap-2">
        {/* 搜索框 */}
        <div className="relative hidden md:block">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="搜索文件..."
            className="
              w-64 h-10 pl-10 pr-4 rounded-lg
              bg-gray-50 dark:bg-slate-700
              border border-gray-200 dark:border-slate-600
              text-sm text-gray-900 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-all
            "
          />
        </div>

        {/* 排序 */}
        <div className="flex items-center gap-1 bg-gray-50 dark:bg-slate-700 rounded-lg p-1">
          <ArrowUpDown size={16} className="text-gray-500 ml-2" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortBy, sortOrder)}
            className="
              h-8 px-2 bg-transparent text-sm text-gray-700 dark:text-gray-300
              border-none focus:outline-none cursor-pointer
            "
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
            className="
              w-8 h-8 flex items-center justify-center rounded
              hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors
            "
          >
            <motion.div
              animate={{ rotate: sortOrder === 'asc' ? 0 : 180 }}
              transition={{ duration: 0.2 }}
            >
              ↑
            </motion.div>
          </button>
        </div>

        {/* 视图切换 */}
        <div className="flex items-center bg-gray-50 dark:bg-slate-700 rounded-lg p-1">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`
              w-8 h-8 flex items-center justify-center rounded transition-colors
              ${viewMode === 'grid'
                ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }
            `}
          >
            <Grid3x3 size={18} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`
              w-8 h-8 flex items-center justify-center rounded transition-colors
              ${viewMode === 'list'
                ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }
            `}
          >
            <List size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
