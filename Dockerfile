FROM node:16

WORKDIR /app

# 复制项目依赖文件
COPY package*.json ./

# 安装依赖
RUN npm install --production

# 复制服务器和数据库文件
COPY server/ ./server/
COPY db/ ./db/

# 创建上传目录
RUN mkdir -p uploads

# 暴露端口
EXPOSE 5000

# 启动命令
CMD ["npm", "start"] 