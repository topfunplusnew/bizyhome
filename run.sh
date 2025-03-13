#!/bin/bash

registry="sf-acr-registry.cn-shanghai.cr.aliyuncs.com"
namespace="siliconflow"
name="bizyair-main"
version=$(date "+%Y%m%d%H%M")
image=${registry}/${namespace}/${name}:${version}

echo $image
docker build -t ${image} .
docker push ${image}

docker rm -f bizyair
docker run -d --name bizyair -p 3000:3000 ${image}
