/**
 * 移动端底部导航栏
 */

import { motion } from 'framer-motion';
import { FolderOpen, Clock, Share2, User } from 'lucide-react';

interface MobileBottomNavProps {
  activeNav: string;
  onNavChange: (nav: string) => void;
}

const navItems = [
  { id: 'files', label: '文件', icon: FolderOpen },
  { id: 'recent', label: '最近', icon: Clock },
  { id: 'shared', label: '分享', icon: Share2 },
  { id: 'profile', label: '我的', icon: User },
];

export function MobileBottomNav({ activeNav, onNavChange }: MobileBottomNavProps) {
  return (
    <nav className="
      lg:hidden fixed bottom-0 left-0 right-0 z-30
      bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg
      border-t border-gray-200 dark:border-slate-700
      safe-area-inset-bottom
    ">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;

          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavChange(item.id)}
              className="
                relative flex flex-col items-center justify-center
                w-16 h-14 rounded-xl transition-colors
              "
            >
              {/* 激活背景 */}
              {isActive && (
                <motion.div
                  layoutId="activeNavBg"
                  className="absolute inset-0 bg-blue-50 dark:bg-blue-900/30 rounded-xl"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}

              {/* 图标 */}
              <div className="relative">
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={`
                    transition-colors
                    ${isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400'
                    }
                  `}
                />
              </div>

              {/* 标签 */}
              <span
                className={`
                  relative text-xs font-medium mt-1 transition-colors
                  ${isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400'
                  }
                `}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
