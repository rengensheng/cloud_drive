/**
 * 网盘系统设计主题配置
 * Cloud Drive Design Theme Configuration
 */

export const cloudDriveTheme = {
  // 颜色系统
  colors: {
    // 主色调 - 清新天空蓝
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },

    // 辅助色
    secondary: {
      purple: '#8b5cf6',
      indigo: '#6366f1',
      teal: '#14b8a6',
      amber: '#f59e0b',
      rose: '#f43f5e',
    },

    // 功能色
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#06b6d4',

    // 浅色主题
    light: {
      bg: '#ffffff',
      bgSecondary: '#f9fafb',
      bgTertiary: '#f3f4f6',
      border: '#e5e7eb',
      borderLight: '#f3f4f6',
      text: '#111827',
      textSecondary: '#6b7280',
      textTertiary: '#9ca3af',
      overlay: 'rgba(0, 0, 0, 0.5)',
    },

    // 暗色主题
    dark: {
      bg: '#0f172a',
      bgSecondary: '#1e293b',
      bgTertiary: '#334155',
      border: '#475569',
      borderLight: '#334155',
      text: '#f1f5f9',
      textSecondary: '#cbd5e1',
      textTertiary: '#94a3b8',
      overlay: 'rgba(0, 0, 0, 0.7)',
    },
  },

  // 字体系统
  typography: {
    fontFamily: {
      sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      mono: '"Fira Code", "JetBrains Mono", Consolas, Monaco, "Courier New", monospace',
    },
    fontSize: {
      xs: '0.75rem',     // 12px
      sm: '0.875rem',    // 14px
      base: '1rem',      // 16px
      lg: '1.125rem',    // 18px
      xl: '1.25rem',     // 20px
      '2xl': '1.5rem',   // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
    },
  },

  // 间距系统
  spacing: {
    0.5: '0.125rem',  // 2px
    1: '0.25rem',     // 4px
    2: '0.5rem',      // 8px
    3: '0.75rem',     // 12px
    4: '1rem',        // 16px
    5: '1.25rem',     // 20px
    6: '1.5rem',      // 24px
    8: '2rem',        // 32px
    10: '2.5rem',     // 40px
    12: '3rem',       // 48px
    16: '4rem',       // 64px
    20: '5rem',       // 80px
  },

  // 圆角系统
  radius: {
    none: '0',
    sm: '0.375rem',   // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',
  },

  // 阴影系统
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 12px 0 rgba(0, 0, 0, 0.08)',
    lg: '0 8px 24px 0 rgba(0, 0, 0, 0.12)',
    xl: '0 16px 48px 0 rgba(0, 0, 0, 0.16)',
    '2xl': '0 24px 64px 0 rgba(0, 0, 0, 0.2)',
    glow: '0 0 24px rgba(59, 130, 246, 0.25)',
    glowPurple: '0 0 24px rgba(139, 92, 246, 0.25)',
  },

  // 动画系统
  animation: {
    duration: {
      fast: '150ms',
      base: '200ms',
      moderate: '300ms',
      slow: '500ms',
    },
    easing: {
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.6)',
    },
  },

  // 布局断点
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Z-index 层级
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
} as const;

export type Theme = typeof cloudDriveTheme;
