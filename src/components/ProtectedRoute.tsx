/**
 * 路由守卫组件
 */

import { Navigate } from 'react-router-dom';
import { authAPI } from '../services/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = authAPI.isAuthenticated();

  if (!isAuthenticated) {
    // 未登录,重定向到登录页
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
