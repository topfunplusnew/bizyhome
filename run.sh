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

# 检查package.json中是否包含postcss-pxtorem
if grep -q "postcss-pxtorem" package.json; then
    echo "postcss-pxtorem found in package.json"
else
    echo "WARNING: postcss-pxtorem not found in package.json, adding it now"
    npm install postcss-pxtorem --save-dev
fi

# 特别处理WAP模式的构建
if [ "$BUILD_TYPE" = "wap" ]; then
    # 备份原始配置
    if [ -f postcss.config.mjs ]; then
        cp postcss.config.mjs postcss.config.mjs.bak
        
        # 修改配置文件，强制启用postcss-pxtorem
        cat > postcss.config.mjs << EOF
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    'postcss-pxtorem': {
      rootValue: 37.5,
      propList: ['*'],
      selectorBlackList: [/^\.pc-/, /^:root$/],
      minPixelValue: 2,
      mediaQuery: false
    }
  },
};

console.log("Using fixed WAP configuration with pxtorem always enabled");
export default config;
EOF
        echo "Created fixed postcss configuration for WAP build"
    fi
fi

# 构建Docker镜像
echo "Starting Docker build with detailed output..."
DOCKER_BUILDKIT=1 docker build --progress=plain --no-cache -t ${image} --build-arg BUILD_TYPE=${BUILD_TYPE} .

# 仅当构建成功时才进行推送和运行
BUILD_RESULT=$?

# 如果是WAP模式且备份了配置文件，恢复原始配置
if [ "$BUILD_TYPE" = "wap" ] && [ -f postcss.config.mjs.bak ]; then
    mv postcss.config.mjs.bak postcss.config.mjs
    echo "Restored original postcss configuration"
fi

if [ $BUILD_RESULT -eq 0 ]; then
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
