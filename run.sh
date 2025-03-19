#!/bin/bash

# 设置默认构建类型
BUILD_TYPE="all"

# 处理命令行参数
if [ $# -ge 1 ]; then
    BUILD_TYPE="$1"
fi

registry="sf-acr-registry.cn-shanghai.cr.aliyuncs.com"
namespace="siliconflow"
name="bizyair-main"
version=$(date "+%Y%m%d%H%M")

# 根据构建类型设置镜像标签
if [ "$BUILD_TYPE" == "all" ]; then
    image=${registry}/${namespace}/${name}:${version}
else
    image=${registry}/${namespace}/${name}-${BUILD_TYPE}:${version}
fi

echo "Build Type: $BUILD_TYPE"
echo "Image Tag: $image"

# 输出调试信息
echo "Current directory: $(pwd)"
echo "Docker version: $(docker --version)"
echo "Files in directory:"
ls -la

# 使用更详细的构建选项和更高级的构建命令
echo "Starting Docker build with detailed output..."
DOCKER_BUILDKIT=1 docker build --progress=plain --no-cache -t ${image} --build-arg BUILD_TYPE=${BUILD_TYPE} .

# 仅当构建成功时才进行推送和运行
if [ $? -eq 0 ]; then
    echo "Build successful, pushing image..."
    docker push ${image}

    # 根据BUILD_TYPE设置主机端口
    HOST_PORT=3000
    if [ "$BUILD_TYPE" = "wap" ]; then
        HOST_PORT=3001
    fi

    # 运行容器（使用与构建类型相对应的容器名和端口）
    container_name="bizyair"
    if [ "$BUILD_TYPE" != "all" ]; then
        container_name="${container_name}-${BUILD_TYPE}"
    fi

    echo "Starting container on host port: $HOST_PORT"
    docker rm -f ${container_name} 2>/dev/null || true
    docker run -d --name ${container_name} -p ${HOST_PORT}:3000 ${image}
else
    echo "Build failed, skipping push and run steps"
    exit 1
fi
