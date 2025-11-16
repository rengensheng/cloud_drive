# Cloud Drive System

一个现代化的云存储网盘系统,采用前后端分离架构。

## 技术栈

### 前端
- **框架**: React 19 + TypeScript
- **构建工具**: Vite (Rolldown)
- **UI 库**: Tailwind CSS 4 + Headless UI
- **动画**: Framer Motion
- **路由**: React Router v6
- **图标**: Lucide React

### 后端
- **语言**: Go 1.21+
- **框架**: Gin
- **数据库**: PostgreSQL
- **ORM**: GORM
- **认证**: JWT
- **密码加密**: bcrypt

## 项目结构

```
.
├── api/                      # 后端 Go 代码
│   ├── cmd/                  # 主程序入口
│   ├── internal/             # 内部包
│   │   ├── config/           # 配置管理
│   │   ├── database/         # 数据库连接
│   │   ├── handlers/         # API 处理器
│   │   ├── middleware/       # 中间件
│   │   └── models/           # 数据模型
│   └── pkg/                  # 公共工具包
│
├── src/                      # 前端代码
│   ├── components/           # React 组件
│   │   ├── cloud-drive/      # 云盘相关组件
│   │   └── ui/               # 通用 UI 组件
│   ├── services/             # API 服务
│   ├── types/                # TypeScript 类型
│   ├── utils/                # 工具函数
│   ├── config/               # 前端配置
│   └── data/                 # 模拟数据
│
└── public/                   # 静态资源
```

## 快速开始

### 环境要求

- Node.js 18+
- Go 1.21+
- PostgreSQL 14+

### 后端设置

1. 安装 PostgreSQL 并创建数据库:
```bash
createdb cloud_drive
```

2. 配置环境变量:
```bash
cd api
cp .env.example .env
# 编辑 .env 文件,修改数据库连接信息
```

3. 安装 Go 依赖并运行:
```bash
go mod download
go run cmd/main.go
```

后端服务将在 `http://localhost:8080` 启动

### 前端设置

1. 安装依赖:
```bash
npm install
```

2. 配置环境变量:
```bash
cp .env.example .env
```

3. 启动开发服务器:
```bash
npm run dev
```

前端将在 `http://localhost:5173` (或 5174) 启动

## API 文档

### 认证接口

#### 注册
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

#### 登录
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 文件接口

所有文件接口需要在 Header 中携带 JWT Token:
```
Authorization: Bearer <your-token>
```

#### 获取文件列表
```
GET /api/files?folder_id=root&sort_by=name&sort_order=asc
```

#### 创建文件
```
POST /api/files
Content-Type: application/json

{
  "name": "document.pdf",
  "type": "document",
  "size": 1024000,
  "path": "/documents/document.pdf",
  "mime_type": "application/pdf"
}
```

#### 更新文件
```
PUT /api/files/:id
Content-Type: application/json

{
  "name": "new-name.pdf",
  "is_favorite": true
}
```

#### 删除文件
```
DELETE /api/files/:id
```

### 文件夹接口

#### 获取文件夹列表
```
GET /api/folders?parent_id=root
```

#### 创建文件夹
```
POST /api/folders
Content-Type: application/json

{
  "name": "My Folder",
  "parent_id": "optional-parent-uuid"
}
```

### 存储接口

#### 获取存储空间信息
```
GET /api/storage
```

## 功能特性

### 已实现
- ✅ 用户注册和登录
- ✅ JWT 认证
- ✅ 文件列表(网格/列表视图)
- ✅ 文件上传界面
- ✅ 文件预览
- ✅ 收藏功能
- ✅ 最近使用
- ✅ 存储空间统计
- ✅ 响应式布局(移动端/桌面端)
- ✅ 暗色模式
- ✅ 动画交互

### 待实现
- ⏳ 实际文件上传(多部分表单)
- ⏳ 文件分享功能
- ⏳ 回收站
- ⏳ 文件搜索
- ⏳ 批量操作
- ⏳ 文件夹树形导航

## 设计规范

### 颜色系统
- 主色调: 清新天空蓝 (#3b82f6)
- 辅助色: 紫色、靛蓝、青色、琥珀色
- 支持亮色和暗色主题

### 动画
- 微交互: 150ms
- 常规过渡: 200ms
- 复杂动画: 300ms
- Framer Motion 提供流畅动画

### 响应式断点
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px
- 2xl: 1536px

## 开发指南

### 添加新的 API 接口

1. 在 `api/internal/handlers/` 创建处理器
2. 在 `api/cmd/main.go` 注册路由
3. 在 `src/services/` 创建对应的前端服务
4. 在组件中调用服务

### 添加新的数据模型

1. 在 `api/internal/models/` 定义 Go 结构体
2. 在 `api/internal/database/database.go` 添加自动迁移
3. 在 `src/types/` 定义对应的 TypeScript 类型

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request!
