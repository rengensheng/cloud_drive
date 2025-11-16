/**
 * 面包屑导航组件
 */

import { motion } from 'framer-motion';
import { ChevronRight, Home } from 'lucide-react';
import type { BreadcrumbItem } from '../../types/file';

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

export function Breadcrumb({ items, onNavigate }: BreadcrumbProps) {
  return (
    <div className="flex items-center gap-1 px-4 py-3 overflow-x-auto">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onNavigate('/')}
        className="
          flex items-center gap-1 px-2 py-1 rounded-lg
          text-sm font-medium text-gray-600 dark:text-gray-400
          hover:bg-gray-100 dark:hover:bg-slate-700
          hover:text-gray-900 dark:hover:text-gray-200
          transition-colors
        "
      >
        <Home size={16} />
        <span>我的文件</span>
      </motion.button>

      {items.map((item, index) => (
        <div key={item.id} className="flex items-center gap-1">
          <ChevronRight size={16} className="text-gray-400" />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate(item.path)}
            className={`
              px-2 py-1 rounded-lg text-sm font-medium transition-colors
              ${index === items.length - 1
                ? 'text-blue-600 dark:text-blue-400 cursor-default'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-gray-200'
              }
            `}
            disabled={index === items.length - 1}
          >
            {item.name}
          </motion.button>
        </div>
      ))}
    </div>
  );
}
