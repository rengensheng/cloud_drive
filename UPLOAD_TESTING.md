# 🚀 文件上传功能测试指南

## ✅ 已实现的真实上传功能

### 后端实现
- ✅ multipart/form-data 文件上传
- ✅ 文件保存到本地磁盘 (`./storage/用户ID/`)
- ✅ 数据库记录创建
- ✅ 用户存储空间自动更新
- ✅ 文件类型自动识别
- ✅ 支持批量上传
- ✅ 文件大小限制 (2GB)

### 前端实现
- ✅ 拖拽上传
- ✅ 点击选择上传
- ✅ 真实上传进度显示
- ✅ 批量文件上传
- ✅ 上传成功后自动刷新列表
- ✅ 错误处理和Toast提示

---

## 🧪 测试步骤

### 1. 启动后端

```bash
cd api

# 确保存储目录存在
mkdir -p storage

# 启动后端服务
go run cmd/main.go
```

后端日志应显示:
```
Server starting on :8080
```

### 2. 前端已运行

前端在 `http://localhost:5174` 已经运行

### 3. 登录账号

1. 访问 `http://localhost:5174`
2. 登录或注册账号
3. 进入云盘主页 `/drive`

### 4. 测试上传功能

#### 方式 1: 点击上传

1. 点击顶部 "上传" 按钮
2. 或点击工具栏 "上传" 按钮
3. 上传对话框打开
4. 点击拖拽区域选择文件
5. 选择一个或多个文件
6. 文件出现在列表中,状态为 "待上传"
7. 点击 "开始上传" 按钮
8. **观察**:
   - 进度条开始移动
   - 状态变为 "上传中"
   - 上传完成后显示绿色对勾
   - Toast 提示: "成功上传 X 个文件"
   - 对话框自动刷新文件列表
   - 文件出现在主列表中

#### 方式 2: 拖拽上传

1. 打开上传对话框
2. 从桌面拖拽文件到对话框
3. 松开鼠标
4. 文件自动添加到列表
5. 点击 "开始上传"
6. 观察上传过程(同上)

---

## 📁 上传后的文件存储

### 后端存储位置

```
api/storage/
└── {用户UUID}/
    ├── 照片_a1b2c3d4.jpg
    ├── 文档_e5f6g7h8.pdf
    └── 视频_i9j0k1l2.mp4
```

### 数据库记录

文件信息保存在 `files` 表:
- `id`: 文件UUID
- `name`: 原始文件名
- `type`: 文件类型 (image/video/document等)
- `size`: 文件大小(字节)
- `path`: 本地存储路径
- `owner_id`: 用户ID
- `created_at`: 上传时间

### 用户存储空间

`users` 表的 `storage_used` 字段自动更新

---

## 🔍 验证上传成功

### 1. 前端验证

✅ 文件列表中出现新上传的文件
✅ 文件名、大小、类型正确显示
✅ 右侧存储空间进度条更新
✅ Toast 显示成功消息

### 2. 后端验证

```bash
# 查看存储目录
cd api
ls -lh storage/{你的用户ID}/

# 应该看到上传的文件
```

### 3. 数据库验证

```bash
# 连接数据库
psql -U postgres cloud_drive

# 查询文件记录
SELECT id, name, type, size, created_at FROM files ORDER BY created_at DESC LIMIT 10;

# 查询用户存储使用量
SELECT username, storage_used, storage_limit FROM users;

# 退出
\q
```

---

## 📊 API 测试 (使用 curl)

```bash
# 1. 登录获取 token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}' | jq -r '.token')

echo "Token: $TOKEN"

# 2. 上传文件
curl -X POST http://localhost:8080/api/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@/path/to/your/file.jpg" \
  -F "files=@/path/to/another/file.pdf"

# 3. 查看文件列表
curl -X GET http://localhost:8080/api/files \
  -H "Authorization: Bearer $TOKEN" | jq

# 4. 查看存储空间
curl -X GET http://localhost:8080/api/storage \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## 🎯 功能特点

### 1. 批量上传
- ✅ 一次可以选择多个文件
- ✅ 同时上传到服务器
- ✅ 整体进度显示

### 2. 文件类型识别
后端自动根据扩展名识别类型:
- `.jpg`, `.png`, `.gif` → image
- `.mp4`, `.avi`, `.mov` → video
- `.mp3`, `.wav` → audio
- `.pdf`, `.doc`, `.txt` → document
- `.zip`, `.rar` → archive
- `.js`, `.py`, `.java` → code

### 3. 存储管理
- ✅ 文件保存到用户专属目录
- ✅ 文件名自动去重 (加UUID后缀)
- ✅ 用户存储空间实时更新
- ✅ 超过限制会拒绝上传

### 4. 错误处理
- ❌ 文件过大 (>2GB) → 提示错误
- ❌ 未登录 → 自动跳转登录
- ❌ 网络错误 → Toast 提示
- ❌ 服务器错误 → 显示具体错误信息

---

## 🐛 故障排查

### 问题 1: 上传失败 "网络错误"

**检查**:
```bash
# 后端是否运行?
curl http://localhost:8080/health

# 查看后端日志
cd api && go run cmd/main.go
```

### 问题 2: 上传后文件列表没更新

**原因**: 可能前端没有重新加载
**解决**: 手动刷新页面,或检查 `onSuccess` 回调

### 问题 3: 数据库中有记录但找不到文件

**检查**:
```bash
# 查看存储目录是否存在
ls -la api/storage/

# 查看权限
ls -ld api/storage/
# 应该是 drwxr-xr-x
```

**修复**:
```bash
chmod 755 api/storage
```

### 问题 4: 上传超大文件失败

**默认限制**: 2GB (在 `.env` 中配置)

修改 `api/.env`:
```
MAX_FILE_SIZE=5368709120  # 5GB
```

---

## 📝 完整测试用例

### 用例 1: 单个图片上传
1. 选择一张图片 (如 `test.jpg`)
2. 上传成功
3. 验证:
   - 文件出现在列表
   - 类型显示为 "image"
   - 缩略图显示
   - 存储空间增加

### 用例 2: 批量文件上传
1. 选择多个文件 (图片+文档+视频)
2. 点击开始上传
3. 验证:
   - 所有文件都上传成功
   - 进度条显示正确
   - Toast 提示 "成功上传 X 个文件"

### 用例 3: 拖拽上传
1. 从桌面拖拽文件到对话框
2. 松开
3. 验证:
   - 文件添加到列表
   - 可以继续添加更多文件
   - 批量上传

### 用例 4: 取消上传
1. 选择文件但不点击上传
2. 点击 "X" 或 "取消"
3. 验证:
   - 对话框关闭
   - 文件未上传
   - 列表无变化

### 用例 5: 上传中途关闭
1. 开始上传大文件
2. 立即尝试关闭对话框
3. 验证:
   - 弹出确认对话框
   - 可以选择继续或取消

---

## ✅ 验证清单

测试完成后,确保:

- [ ] 可以点击上传文件
- [ ] 可以拖拽上传文件
- [ ] 上传进度正确显示
- [ ] 上传成功后有 Toast 提示
- [ ] 文件出现在列表中
- [ ] 文件信息正确 (名称/大小/类型)
- [ ] 存储空间统计更新
- [ ] 后端存储目录有文件
- [ ] 数据库有记录
- [ ] 可以下载/预览上传的文件
- [ ] 批量上传正常工作
- [ ] 错误处理正常 (网络断开/超大文件等)

---

## 🎉 总结

**上传功能现在是真实的!**

- ✅ 前端真实上传到后端
- ✅ 后端保存到磁盘
- ✅ 数据库记录完整
- ✅ 存储空间实时更新
- ✅ 进度显示
- ✅ 错误处理完善

不再是假的模拟上传了! 🚀
