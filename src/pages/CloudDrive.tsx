/**
 * 云盘主页面
 */

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { TopNav } from '../components/cloud-drive/TopNav';
import { Sidebar } from '../components/cloud-drive/Sidebar';
import { Breadcrumb } from '../components/cloud-drive/Breadcrumb';
import { FileToolbar } from '../components/cloud-drive/FileToolbar';
import { FileCard } from '../components/cloud-drive/FileCard';
import { FileListRow } from '../components/cloud-drive/FileListRow';
import { EmptyState } from '../components/cloud-drive/EmptyState';
import { FileUploadDialog } from '../components/cloud-drive/FileUploadDialog';
import { FilePreviewDialog } from '../components/cloud-drive/FilePreviewDialog';
import { MobileBottomNav } from '../components/cloud-drive/MobileBottomNav';
import { useToast } from '../components/Toast';
import { authAPI } from '../services/auth';
import { fileAPI } from '../services/file';
import { storageAPI, type StorageInfo } from '../services/storage';
import type { FileItem, ViewMode, SortBy, SortOrder, BreadcrumbItem } from '../types/file';

export default function CloudDrivePage() {
  const navigate = useNavigate();
  const toast = useToast();

  // 主题状态
  const [isDark, setIsDark] = useState(false);

  // 侧边栏状态
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('files');

  // 文件数据
  const [files, setFiles] = useState<FileItem[]>([]);
  const [storage, setStorage] = useState<StorageInfo>({
    used: 0,
    total: 107374182400,
    breakdown: { images: 0, videos: 0, documents: 0, others: 0 },
  });
  const [loading, setLoading] = useState(true);

  // 视图状态
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // 对话框状态
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  // 面包屑
  const [breadcrumbs] = useState<BreadcrumbItem[]>([]);

  // 加载数据
  useEffect(() => {
    loadFiles();
    loadStorage();
  }, [activeNav, sortBy, sortOrder]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      let fetchedFiles: FileItem[];

      switch (activeNav) {
        case 'favorites':
          fetchedFiles = await fileAPI.getFavorites();
          break;
        case 'recent':
          fetchedFiles = await fileAPI.getRecent();
          break;
        default:
          fetchedFiles = await fileAPI.list({
            sort_by: sortBy,
            sort_order: sortOrder,
          });
      }

      setFiles(fetchedFiles);
    } catch (error: any) {
      console.error('Failed to load files:', error);
      toast.error(error.message || '加载文件列表失败');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStorage = async () => {
    try {
      const storageInfo = await storageAPI.getInfo();
      setStorage(storageInfo);
    } catch (error: any) {
      console.error('Failed to load storage:', error);
      // 存储信息失败不影响主功能,静默处理
    }
  };

  // 排序和筛选文件
  const sortedFiles = useMemo(() => {
    const sorted = [...files].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'modifiedAt':
          comparison = a.modifiedAt.getTime() - b.modifiedAt.getTime();
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    // 文件夹始终排在前面
    return sorted.sort((a, b) => {
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;
      return 0;
    });
  }, [files, sortBy, sortOrder]);

  // 处理文件选择
  const handleSelectFile = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // 处理文件打开
  const handleOpenFile = (file: FileItem) => {
    if (file.type === 'folder') {
      console.log('打开文件夹:', file.name);
    } else {
      setPreviewFile(file);
    }
  };

  // 切换收藏
  const handleToggleFavorite = async (fileId: string) => {
    try {
      const file = files.find((f) => f.id === fileId);
      if (!file) return;

      await fileAPI.update(fileId, {
        is_favorite: !file.isFavorite,
      });

      // 更新本地状态
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, isFavorite: !f.isFavorite } : f
        )
      );

      toast.success(file.isFavorite ? '已取消收藏' : '已添加到收藏');
    } catch (error: any) {
      console.error('Failed to toggle favorite:', error);
      toast.error(error.message || '操作失败');
    }
  };

  // 删除文件
  const handleDeleteFile = async (fileId: string) => {
    try {
      await fileAPI.delete(fileId);
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      await loadStorage(); // 重新加载存储信息
      toast.success('文件已删除');
    } catch (error: any) {
      console.error('Failed to delete file:', error);
      toast.error(error.message || '删除失败');
    }
  };

  // 登出
  const handleLogout = () => {
    authAPI.logout();
    navigate('/auth');
    toast.info('已退出登录');
  };

  // 处理预览导航
  const handlePreviewNavigate = (direction: 'prev' | 'next') => {
    if (!previewFile) return;

    const currentIndex = sortedFiles.findIndex((f) => f.id === previewFile.id);
    let nextIndex = currentIndex;

    if (direction === 'prev' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    } else if (direction === 'next' && currentIndex < sortedFiles.length - 1) {
      nextIndex = currentIndex + 1;
    }

    setPreviewFile(sortedFiles[nextIndex]);
  };

  // 处理排序变化
  const handleSortChange = (newSortBy: SortBy, newSortOrder: SortOrder) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  return (
    <div className={`${isDark ? 'dark' : ''} h-screen flex flex-col bg-gray-50 dark:bg-slate-900`}>
      {/* 顶部导航 */}
      <TopNav
        isDark={isDark}
        onThemeToggle={() => setIsDark(!isDark)}
        onUpload={() => setUploadDialogOpen(true)}
        onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
        onLogout={handleLogout}
      />

      {/* 主体内容 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 侧边栏 - 桌面端 */}
        <div className="hidden lg:block">
          <Sidebar
            activeNav={activeNav}
            onNavChange={setActiveNav}
            storage={storage}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* 侧边栏 - 移动端 */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* 遮罩 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden fixed inset-0 bg-black/50 z-40"
              />

              {/* 侧边栏 */}
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="lg:hidden fixed left-0 top-16 bottom-0 w-72 z-50"
              >
                <Sidebar
                  activeNav={activeNav}
                  onNavChange={(nav) => {
                    setActiveNav(nav);
                    setMobileMenuOpen(false);
                  }}
                  storage={storage}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* 主内容区 */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* 面包屑导航 */}
          {breadcrumbs.length > 0 && (
            <Breadcrumb
              items={breadcrumbs}
              onNavigate={(path) => console.log('导航到:', path)}
            />
          )}

          {/* 工具栏 */}
          <FileToolbar
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
            selectedCount={selectedIds.length}
            onUpload={() => setUploadDialogOpen(true)}
            onCreateFolder={() => console.log('创建文件夹')}
          />

          {/* 文件列表区域 */}
          <div className="flex-1 overflow-auto bg-white dark:bg-slate-800">
            {sortedFiles.length === 0 ? (
              <EmptyState onUpload={() => setUploadDialogOpen(true)} />
            ) : (
              <div className="p-4">
                {viewMode === 'grid' ? (
                  // 网格视图
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                    {sortedFiles.map((file) => (
                      <FileCard
                        key={file.id}
                        file={file}
                        isSelected={selectedIds.includes(file.id)}
                        onSelect={handleSelectFile}
                        onOpen={handleOpenFile}
                      />
                    ))}
                  </div>
                ) : (
                  // 列表视图
                  <div className="space-y-1">
                    {/* 表头 */}
                    <div className="hidden lg:flex items-center gap-4 px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-slate-700">
                      <div className="w-5" />
                      <div className="w-10" />
                      <div className="flex-1">名称</div>
                      <div className="w-24">所有者</div>
                      <div className="w-24">大小</div>
                      <div className="w-32">修改时间</div>
                      <div className="w-8" />
                    </div>

                    {/* 文件行 */}
                    {sortedFiles.map((file) => (
                      <FileListRow
                        key={file.id}
                        file={file}
                        isSelected={selectedIds.includes(file.id)}
                        onSelect={handleSelectFile}
                        onOpen={handleOpenFile}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* 移动端底部导航 */}
      <MobileBottomNav activeNav={activeNav} onNavChange={setActiveNav} />

      {/* 上传对话框 */}
      <FileUploadDialog
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        onSuccess={() => {
          loadFiles(); // 上传成功后重新加载文件列表
          loadStorage(); // 重新加载存储信息
        }}
      />

      {/* 文件预览对话框 */}
      <FilePreviewDialog
        file={previewFile}
        files={sortedFiles}
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        onNavigate={handlePreviewNavigate}
        onToggleFavorite={handleToggleFavorite}
        onDelete={handleDeleteFile}
      />
    </div>
  );
}
