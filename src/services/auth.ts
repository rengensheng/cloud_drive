/**
 * 认证 API
 */

import { api, TokenManager } from './api';

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  storage_used: number;
  storage_limit: number;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const authAPI = {
  // 注册
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    TokenManager.set(response.token);
    return response;
  },

  // 登录
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    TokenManager.set(response.token);
    return response;
  },

  // 登出
  logout: () => {
    TokenManager.remove();
  },

  // 获取个人资料
  getProfile: async (): Promise<User> => {
    return api.get<User>('/profile');
  },

  // 检查是否已登录
  isAuthenticated: (): boolean => {
    return !!TokenManager.get();
  },
};
