#!/bin/bash

# Cloud Drive 系统后端启动脚本

echo "🚀 启动云盘后端服务..."

# 检查 Go 是否安装
if ! command -v go &> /dev/null; then
    echo "❌ 错误: 未安装 Go. 请先安装 Go 1.21 或更高版本"
    echo "访问: https://golang.org/dl/"
    exit 1
fi

# 检查 PostgreSQL 是否运行
if ! pg_isready &> /dev/null; then
    echo "⚠️  警告: PostgreSQL 可能未运行"
    echo "请确保 PostgreSQL 已启动并运行"
fi

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo "📝 创建 .env 文件..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件配置数据库连接信息"
    echo "默认配置:"
    echo "  - 数据库: cloud_drive"
    echo "  - 用户: postgres"
    echo "  - 密码: postgres"
    echo ""
    read -p "按 Enter 继续..."
fi

# 下载依赖
echo "📦 下载 Go 依赖..."
go mod download

# 创建数据库 (如果不存在)
echo "🗄️  检查数据库..."
DB_NAME=${DB_NAME:-cloud_drive}
if command -v psql &> /dev/null; then
    psql -U postgres -lqt | cut -d \| -f 1 | grep -qw $DB_NAME
    if [ $? -ne 0 ]; then
        echo "创建数据库 $DB_NAME..."
        createdb -U postgres $DB_NAME
    else
        echo "数据库 $DB_NAME 已存在"
    fi
fi

# 启动服务器
echo "✨ 启动服务器..."
echo ""
go run cmd/main.go
