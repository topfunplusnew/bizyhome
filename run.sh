#!/bin/bash

# 设置默认构建类型
BUILD_TYPE="pc"

# 设置默认构建环境，pc,pcUat,wap,wapUat
BUILD_ENV="pc"

# 处理命令行参数
if [ $# -ge 1 ]; then
    BUILD_TYPE="$1"
fi

if [ $# -ge 2 ]; then
    BUILD_ENV="$2"
    # 检查 BUILD_ENV 是否为有效值
    if [ "$BUILD_ENV" != "pc" ] && [ "$BUILD_ENV" != "pcUat" ] && [ "$BUILD_ENV" != "wap" ] && [ "$BUILD_ENV" != "wapUat" ]; then
        echo "错误: BUILD_ENV 必须是 'pc' 或 'pcUat' 或 'wap' 或 'wapUat'"
        exit 1
    fi
fi

registry="sf-acr-registry.cn-shanghai.cr.aliyuncs.com"
namespace="siliconflow"
name="bizyair-main"
version=$(date "+%Y%m%d%H%M")

# 根据构建类型设置镜像标签
image=${registry}/${namespace}/${name}-${BUILD_TYPE}:${version}

echo "Build Type: $BUILD_TYPE"
echo "Build Env: $BUILD_ENV"
echo "Image Tag: $image"

# 使用 --build-arg 将构建类型传递给 Docker
docker build -t ${image} --build-arg BUILD_ENV=${BUILD_ENV} .
docker push ${image}

# 根据BUILD_TYPE设置主机端口
HOST_PORT=3000
if [ "$BUILD_TYPE" = "wap" ]; then
    HOST_PORT=3001
fi

# 运行容器（使用与构建类型相对应的容器名和端口）
container_name="bizyair-${BUILD_TYPE}"

echo "Starting container on host port: $HOST_PORT"
docker rm -f ${container_name} 2>/dev/null || true
docker run -d --name ${container_name} -p ${HOST_PORT}:3000 \
    -e NEXT_PUBLIC_COMFY_URL=https://comfy.bizyair.cn \
    -e NEXT_PUBLIC_API_URL=https://comfy.bizyair.cn \
    ${image}
