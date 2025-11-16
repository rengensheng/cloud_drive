/**
 * 侧边栏导航组件
 */

import { motion } from 'framer-motion';
import {
  FolderOpen,
  Clock,
  Users,
  Share2,
  Star,
  Trash2,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import { StorageUsage } from './StorageUsage';
import type { StorageInfo } from '../../data/mock-data';

interface SidebarProps {
  activeNav: string;
  onNavChange: (nav: string) => void;
  storage: StorageInfo;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const navItems = [
  { id: 'files', label: '我的文件', icon: FolderOpen },
  { id: 'recent', label: '最近使用', icon: Clock },
  { id: 'shared-with-me', label: '分享给我', icon: Users },
  { id: 'my-shares', label: '我的分享', icon: Share2 },
  { id: 'favorites', label: '收藏', icon: Star },
  { id: 'trash', label: '回收站', icon: Trash2 },
];

export function Sidebar({
  activeNav,
  onNavChange,
  storage,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 72 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="
        relative h-full bg-white dark:bg-slate-800
        border-r border-gray-200 dark:border-slate-700
        flex flex-col
      "
    >
      {/* 收起/展开按钮 */}
      <button
        onClick={onToggleCollapse}
        className="
          absolute -right-3 top-6 z-10
          w-6 h-6 rounded-full bg-white dark:bg-slate-700
          border border-gray-200 dark:border-slate-600
          flex items-center justify-center
          hover:shadow-md transition-shadow
        "
      >
        <motion.div
          animate={{ rotate: isCollapsed ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronLeft size={14} className="text-gray-600 dark:text-gray-400" />
        </motion.div>
      </button>

      {/* 导航列表 */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ x: isCollapsed ? 0 : 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavChange(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                transition-colors text-left
                ${isActive
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }
              `}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2 : 1.5}
                className="shrink-0"
              />
              {!isCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </motion.button>
          );
        })}

        <div className="pt-2 pb-1">
          <div className="h-px bg-gray-200 dark:bg-slate-700" />
        </div>

        {/* 设置 */}
        <motion.button
          whileHover={{ x: isCollapsed ? 0 : 4 }}
          whileTap={{ scale: 0.98 }}
          className="
            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
            text-gray-700 dark:text-gray-300
            hover:bg-gray-50 dark:hover:bg-slate-700
            transition-colors text-left
          "
          title={isCollapsed ? '设置' : undefined}
        >
          <Settings size={20} strokeWidth={1.5} className="shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">设置</span>}
        </motion.button>
      </nav>

      {/* 存储空间 */}
      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="p-3"
        >
          <StorageUsage storage={storage} />
        </motion.div>
      )}
    </motion.div>
  );
}
