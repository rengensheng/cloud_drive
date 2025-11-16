import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { authAPI } from '../services/auth';

const Auth = lazy(() => import('../pages/Auth'));
const CloudDrive = lazy(() => import('../pages/CloudDrive'));
const NotFound = lazy(() => import('../pages/NotFound'));

function LazyComponent({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading page..." size="md" />}>
      {children}
    </Suspense>
  );
}

export function Router() {
  return (
    <Routes>
      {/* 根路径 - 根据登录状态重定向 */}
      <Route
        path="/"
        element={
          authAPI.isAuthenticated() ? (
            <Navigate to="/drive" replace />
          ) : (
            <Navigate to="/auth" replace />
          )
        }
      />

      {/* 登录/注册页 */}
      <Route
        path="/auth"
        element={
          <LazyComponent>
            <Auth />
          </LazyComponent>
        }
      />

      {/* 云盘主页 - 需要认证 */}
      <Route
        path="/drive"
        element={
          <ProtectedRoute>
            <LazyComponent>
              <CloudDrive />
            </LazyComponent>
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route
        path="*"
        element={
          <LazyComponent>
            <NotFound />
          </LazyComponent>
        }
      />
    </Routes>
  );
}
