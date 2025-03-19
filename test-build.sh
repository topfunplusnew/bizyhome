#!/bin/bash

# 测试不同平台的构建
echo "Testing regular build..."
npm run build

echo "========================================="
echo "Testing PC build..."
NEXT_PUBLIC_PLATFORM=pc npm run build

echo "========================================="
echo "Testing WAP build..."
NEXT_PUBLIC_PLATFORM=wap npm run build 