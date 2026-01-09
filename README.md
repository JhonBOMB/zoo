# 北京动物园网站 (Beijing Zoo Website)

这是一个基于 Node.js, Express 和 MySQL 构建的北京动物园管理系统网站。

## 项目介绍

本项目旨在提供一个全面的动物园信息管理和服务平台，包括前台用户浏览和后台管理功能。

### 主要功能

*   **用户功能**:
    *   用户注册与登录
    *   浏览动物信息 (Animals)
    *   查看科普知识 (Science)
    *   在线购票 (Tickets)
    *   个人中心 (Profile)
    *   查看通知公告 (Notifications)
*   **管理员功能**:
    *   后台仪表盘 (Dashboard)
    *   发布和管理通知
    *   管理用户信息

## 技术栈

*   **后端**: Node.js, Express
*   **数据库**: MySQL
*   **前端**: HTML, CSS, JavaScript (原生)
*   **认证**: JWT (JSON Web Tokens)

## 快速开始

### 前置要求

*   [Node.js](https://nodejs.org/) (推荐 v14+)
*   [MySQL](https://www.mysql.com/) 数据库

### 安装步骤

1.  克隆仓库:
    ```bash
    git clone https://github.com/JhonBOMB/zoo.git
    cd zoo
    ```

2.  安装依赖:
    ```bash
    npm install
    ```

3.  配置环境变量:
    复制 `.env.example` (如果有) 或直接创建 `.env` 文件，并配置数据库连接信息：
    ```env
    DB_HOST=localhost
    DB_USER=your_username
    DB_PASSWORD=your_password
    DB_NAME=beijing_zoo
    JWT_SECRET=your_secret_key
    ```

4.  初始化数据库:
    ```bash
    npm run init-db
    ```

5.  启动服务器:
    ```bash
    npm start
    ```
    或者使用开发模式 (自动重启):
    ```bash
    npm run dev
    ```

6.  访问网站:
    打开浏览器访问 `http://localhost:3000` (默认端口，请根据实际配置调整)。

## 目录结构

*   `server.js`: 后端入口文件
*   `scripts/`: 包含数据库初始化等脚本
*   `data/`: 数据文件
*   `styles/`: CSS 样式文件
*   `images/`: 图片资源
*   `*.html`: 前端页面文件

## 许可证

MIT License
