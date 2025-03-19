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

# 使用 --build-arg 将构建类型传递给 Docker
docker build -t ${image} --build-arg BUILD_TYPE=${BUILD_TYPE} .
docker push ${image}

# 运行容器（使用与构建类型相对应的容器名）
container_name="bizyair"
if [ "$BUILD_TYPE" != "all" ]; then
    container_name="${container_name}-${BUILD_TYPE}"
fi

docker rm -f ${container_name} 2>/dev/null || true
docker run -d --name ${container_name} -p 3000:3000 ${image}
