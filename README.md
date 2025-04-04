# 索马立方体解法记录系统

这是一个用于记录索马立方体(Soma Cube)不同解法的Web应用程序。用户可以添加新的解法并查看所有已记录的解法。

## 功能特点

- 记录索马立方体的不同解法
- 每种解法记录四种组件的坐标：L型、T型、三爪型和三块型
- 可选择上传解法的正面和反面图片
- 防止录入重复的解法（基于四个组件的坐标）
- 响应式界面，适配各种屏幕尺寸

## 技术栈

- 前端：React.js, Bootstrap
- 后端：Node.js, Express.js
- 数据库：SQLite

## 安装与运行

1. 安装依赖：

```bash
# 安装服务器依赖
npm install

# 安装客户端依赖
cd client
npm install
cd ..
```

2. 初始化数据库：

```bash
node db/init.js
```

3. 启动应用：

```bash
# 开发模式下同时运行前端和后端
npm run dev-all

# 或者分别运行
# 仅后端
npm run dev

# 仅前端
npm run client
```

4. 打开浏览器访问 http://localhost:3000

## Docker部署说明

### 前提条件

1. 在Windows上安装Docker Desktop
   - 访问 [Docker Desktop官网](https://www.docker.com/products/docker-desktop/)
   - 下载并安装Docker Desktop for Windows
   - 安装完成后启动Docker Desktop

### 部署步骤

1. 克隆或下载本项目到本地

2. 打开命令提示符或PowerShell，进入项目根目录

3. 构建并启动容器
   ```
   docker-compose up -d
   ```

4. 等待构建和启动完成后，访问应用
   - 前端: http://localhost
   - 后端API: http://localhost:5000

### 数据持久化

- 数据库文件存储在宿主机的`db`目录
- 上传的图片存储在宿主机的`uploads`目录
- 这些目录通过卷挂载保持数据持久化

### 常用命令

- 查看运行中的容器
  ```
  docker ps
  ```

- 查看容器日志
  ```
  docker logs somacube-backend
  docker logs somacube-frontend
  ```

- 停止并移除容器
  ```
  docker-compose down
  ```

- 重新构建并启动容器
  ```
  docker-compose up -d --build
  ```

## 使用说明

### 添加新解法

1. 在"添加新解法"部分填写四个必填的组件坐标：
   - L型组件坐标（如：000）
   - T型组件坐标（如：010）
   - 三爪型组件坐标（如：022）
   - 三块型组件坐标（如：201）
   
2. 可选：上传解法的正面图片和反面图片
   
3. 点击"添加解法"按钮提交

### 查看解法

- 所有已添加的解法将显示在"所有解法"部分
- 每个解法卡片显示组件坐标和上传的图片（如果有）

## 注意事项

- 坐标格式必须是三位数字，每一位的范围是0-2
- 如果尝试添加已存在的解法（四个坐标完全相同），系统会拒绝录入并显示提示信息 