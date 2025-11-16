/**
 * 顶部导航栏组件
 */

import { motion } from 'framer-motion';
import {
  Cloud,
  Search,
  Upload,
  Bell,
  Moon,
  Sun,
  User,
  Settings,
  LogOut,
  Menu,
} from 'lucide-react';
import { useState } from 'react';

interface TopNavProps {
  isDark: boolean;
  onThemeToggle: () => void;
  onUpload?: () => void;
  onMenuToggle?: () => void;
  onLogout?: () => void;
}

export function TopNav({ isDark, onThemeToggle, onUpload, onMenuToggle, onLogout }: TopNavProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="
      sticky top-0 z-30 h-16
      bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg
      border-b border-gray-200 dark:border-slate-700
      flex items-center justify-between px-4 gap-4
    ">
      {/* 左侧 - Logo */}
      <div className="flex items-center gap-4">
        {/* 移动端菜单按钮 */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu size={20} className="text-gray-600 dark:text-gray-400" />
        </button>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Cloud size={20} className="text-white" strokeWidth={2.5} />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              云端网盘
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
              Cloud Drive
            </p>
          </div>
        </motion.div>
      </div>

      {/* 中间 - 搜索框(仅桌面端显示) */}
      <div className="hidden md:block flex-1 max-w-2xl">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="搜索文件、文件夹..."
            className="
              w-full h-11 pl-11 pr-4 rounded-xl
              bg-gray-50 dark:bg-slate-800
              border border-gray-200 dark:border-slate-700
              text-sm text-gray-900 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-all
            "
          />
        </div>
      </div>

      {/* 右侧 - 操作按钮 */}
      <div className="flex items-center gap-2">
        {/* 上传按钮 */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onUpload}
          className="
            hidden sm:flex items-center gap-2 h-10 px-4 rounded-lg
            bg-blue-500 hover:bg-blue-600 text-white font-medium text-sm
            shadow-lg shadow-blue-500/30
            transition-colors
          "
        >
          <Upload size={18} />
          <span>上传</span>
        </motion.button>

        {/* 通知 */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNotifications(!showNotifications)}
            className="
              relative w-10 h-10 flex items-center justify-center rounded-lg
              hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors
            "
          >
            <Bell size={20} className="text-gray-600 dark:text-gray-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </motion.button>

          {/* 通知下拉菜单 */}
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="
                absolute right-0 top-12 w-80
                bg-white dark:bg-slate-800 rounded-xl
                border border-gray-200 dark:border-slate-700
                shadow-xl overflow-hidden
              "
            >
              <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  通知
                </h3>
              </div>
              <div className="p-4 text-sm text-gray-600 dark:text-gray-400 text-center">
                暂无新通知
              </div>
            </motion.div>
          )}
        </div>

        {/* 主题切换 */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onThemeToggle}
          className="
            w-10 h-10 flex items-center justify-center rounded-lg
            hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors
          "
        >
          <motion.div
            initial={false}
            animate={{ rotate: isDark ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {isDark ? (
              <Sun size={20} className="text-gray-600 dark:text-gray-400" />
            ) : (
              <Moon size={20} className="text-gray-600 dark:text-gray-400" />
            )}
          </motion.div>
        </motion.button>

        {/* 用户菜单 */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="
              w-10 h-10 rounded-full overflow-hidden
              bg-gradient-to-br from-blue-500 to-purple-500
              flex items-center justify-center text-white font-medium
              ring-2 ring-white dark:ring-slate-900
            "
          >
            <span>U</span>
          </motion.button>

          {/* 用户下拉菜单 */}
          {showUserMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="
                absolute right-0 top-12 w-56
                bg-white dark:bg-slate-800 rounded-xl
                border border-gray-200 dark:border-slate-700
                shadow-xl overflow-hidden
              "
            >
              <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  用户名
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  user@example.com
                </p>
              </div>

              <div className="py-2">
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                  <User size={16} />
                  个人资料
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                  <Settings size={16} />
                  设置
                </button>
              </div>

              <div className="py-2 border-t border-gray-200 dark:border-slate-700">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <LogOut size={16} />
                  退出登录
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </header>
  );
}
