# 使用 Node.js 22 作为基础镜像
FROM swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/node:22-alpine3.20

# 设置工作目录
WORKDIR /app

# 复制 Next.js 应用程序代码到容器中
COPY . .

# 安装依赖
RUN npm install

# 全局安装 PM2
RUN npm install -g pm2

# 构建 Next.js 应用
RUN npm run build

# 暴露端口
EXPOSE 3000

# 使用 PM2 运行应用
CMD ["pm2-runtime", "start", "npm", "--", "start"]