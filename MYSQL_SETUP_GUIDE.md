# MySQL本地数据库设置指南

## 🎯 概述
这个指南将帮助你将现有的北京动物园网站从LocalStorage迁移到MySQL数据库。

## 📋 前提条件

### 1. 安装MySQL
你需要先在本地安装MySQL服务器：

**Windows用户：**
1. 下载MySQL Installer：https://dev.mysql.com/downloads/installer/
2. 运行安装程序，选择"Developer Default"
3. 设置root密码（请记住这个密码）
4. 记住端口号（默认是3306）

**macOS用户：**
```bash
# 使用Homebrew安装
brew install mysql
brew services start mysql

# 设置root密码
mysql_secure_installation
```

**Linux用户：**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### 2. 安装Node.js
确保你已经安装了Node.js（版本14或更高）
```bash
    node --version
```

## 🔧 配置步骤

### 步骤1：更新配置文件
编辑 `.env` 文件，填入你的MySQL配置：
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=beijing_zoo
JWT_SECRET=your_jwt_secret_key_here
PORT=3000
FRONTEND_URL=http://localhost:8080
```

### 步骤2：安装依赖
```bash
npm install
```

### 步骤3：初始化数据库
```bash
npm run init-db
```
这个命令会：
- 创建数据库
- 创建所有需要的表
- 插入初始数据（包括动物和票价信息）
- 创建管理员账户（用户名: admin，密码: admin123）

### 步骤4：启动服务器
```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

## 🧪 测试数据库连接

启动服务器后，你可以通过以下方式测试：

1. **访问主页**：http://localhost:3000
2. **测试API**：http://localhost:3000/api/animals
3. **获取动物详情**：http://localhost:3000/api/animals/1

## 🗂️ 数据库结构

### 数据表说明

| 表名 | 说明 |
|------|------|
| `users` | 用户表，存储用户信息和登录凭证 |
| `animals` | 动物表，存储动物详细信息 |
| `ticket_prices` | 票价表，存储不同类型门票价格 |
| `orders` | 订单表，存储用户购票订单 |
| `favorites` | 收藏表，存储用户收藏的动物 |
| `science_articles` | 科普文章表，存储科普内容 |

### 主要字段说明

**users表：**
- `id`: 用户ID
- `username`: 用户名
- `email`: 邮箱
- `password_hash`: 密码哈希
- `is_admin`: 是否管理员

**animals表：**
- `id`: 动物ID
- `name`: 动物名称
- `scientific_name`: 学名
- `category`: 分类（哺乳动物、鸟类等）
- `conservation_status`: 保护状态
- `description`: 详细描述

## 🔌 API端点

### 动物相关
- `GET /api/animals` - 获取所有动物
- `GET /api/animals/:id` - 获取单个动物详情

### 票价相关
- `GET /api/prices` - 获取所有票价信息

### 用户相关
- `GET /api/users/:id` - 获取用户信息

### 订单相关
- `GET /api/orders?userId=1` - 获取用户订单
- `POST /api/orders` - 创建新订单

### 收藏相关
- `GET /api/favorites/:userId` - 获取用户收藏
- `POST /api/favorites` - 添加收藏
- `DELETE /api/favorites` - 取消收藏

## 🚀 下一步：修改前端代码

数据库设置完成后，你需要修改前端JavaScript文件，让它们从API获取数据而不是使用LocalStorage。主要需要修改的文件：

1. `scripts/animals.js` - 动物列表功能
2. `scripts/tickets.js` - 购票功能
3. `scripts/profile.js` - 用户中心和订单功能

## 🔧 常见问题解决

### 1. 数据库连接失败
- 检查MySQL服务是否启动
- 检查用户名和密码是否正确
- 检查端口号是否正确

### 2. 权限问题
```sql
-- 如果连接失败，可以尝试在MySQL中执行：
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

### 3. 中文乱码问题
确保数据库字符集设置为utf8mb4：
```sql
ALTER DATABASE beijing_zoo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 📞 需要帮助？

如果遇到问题，请检查：
1. MySQL是否正确安装并运行
2. `.env`文件配置是否正确
3. 防火墙是否阻止了端口访问
4. 查看控制台错误信息

---

完成这些步骤后，你的MySQL数据库就设置好了！接下来我可以帮你修改前端代码来连接这个后端API。