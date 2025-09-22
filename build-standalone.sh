#!/bin/bash

# Standalone 模式构建脚本
# 用于构建和测试 standalone 模式的应用

# 设置默认构建环境
BUILD_ENV=${1:-pc}

echo "Building in standalone mode for environment: $BUILD_ENV"

# 检查 BUILD_ENV 是否为有效值
if [ "$BUILD_ENV" != "pc" ] && [ "$BUILD_ENV" != "pc-uat" ] && [ "$BUILD_ENV" != "wap" ] && [ "$BUILD_ENV" != "wap-uat" ]; then
    echo "错误: BUILD_ENV 必须是 'pc' 或 'pc-uat' 或 'wap' 或 'wap-uat'"
    exit 1
fi

# 构建应用
echo "Building application..."
npm run build:${BUILD_ENV}

# 检查 standalone 文件夹是否存在
if [ ! -d ".next/standalone" ]; then
    echo "错误: standalone 文件夹不存在，请检查 next.config.ts 中的 output 配置"
    exit 1
fi

echo "Standalone build completed successfully!"
echo "Standalone files location: .next/standalone/"
echo "Server file: .next/standalone/server.js"

# 显示文件大小对比
echo ""
echo "=== 文件大小对比 ==="
echo "Standalone 文件夹大小:"
du -sh .next/standalone/

echo ""
echo "原始 .next 文件夹大小:"
du -sh .next/

echo ""
echo "=== 部署说明 ==="
echo "1. 复制 standalone 文件夹到服务器"
echo "2. 复制 public 文件夹到 standalone 目录"
echo "3. 复制 .next/static 文件夹到 standalone/.next/static"
echo "4. 运行: node server.js"
