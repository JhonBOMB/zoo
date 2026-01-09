const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { loginAdmin, registerUser, loginUser, requireAdmin, requireAuth, optionalAuth } = require('./auth');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname)));

// 确保上传目录存在
const uploadDir = path.join(__dirname, 'images', 'animals');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置multer用于文件上传
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // 生成唯一的文件名
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 限制文件大小为5MB
    },
    fileFilter: function (req, file, cb) {
        // 只允许图片文件
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('只允许上传图片文件'));
        }
    }
});

// 数据库连接池
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'beijing_zoo',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// 测试数据库连接
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ MySQL数据库连接成功');
        connection.release();
    } catch (error) {
        console.error('❌ 数据库连接失败:', error.message);
        process.exit(1);
    }
}

// 动物相关API路由
app.get('/api/animals', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM animals ORDER BY name');
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('获取动物数据失败:', error);
        res.status(500).json({
            success: false,
            message: '获取动物数据失败'
        });
    }
});

// 获取单个动物详情
app.get('/api/animals/:id', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM animals WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该动物'
            });
        }
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('获取动物详情失败:', error);
        res.status(500).json({
            success: false,
            message: '获取动物详情失败'
        });
    }
});

// 票价相关API
app.get('/api/prices', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM ticket_prices ORDER BY ticket_type');
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('获取票价数据失败:', error);
        res.status(500).json({
            success: false,
            message: '获取票价数据失败'
        });
    }
});

// ===== 通知相关API（公开接口） =====

// 获取通知列表（支持分页和筛选）
app.get('/api/notifications', async (req, res) => {
    try {
        const { type, status, page = 1, limit = 10 } = req.query;

        // 确保page和limit是有效的数字
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
        const offset = (pageNum - 1) * limitNum;

        let query = 'SELECT * FROM notifications WHERE 1=1';
        let countQuery = 'SELECT COUNT(*) as total FROM notifications WHERE 1=1';
        let params = [];
        let countParams = [];

        // 只显示已发布且未过期的通知（公开接口）
        query += ' AND status = ? AND (expire_time IS NULL OR expire_time > NOW())';
        countQuery += ' AND status = ? AND (expire_time IS NULL OR expire_time > NOW())';
        params.push('published');
        countParams.push('published');

        // 类型筛选
        if (type) {
            query += ' AND type = ?';
            countQuery += ' AND type = ?';
            params.push(type);
            countParams.push(type);
        }

        // 按优先级和发布时间排序 (使用CASE WHEN代替FIELD函数)
        query += ' ORDER BY CASE priority WHEN "urgent" THEN 1 WHEN "high" THEN 2 WHEN "normal" THEN 3 WHEN "low" THEN 4 ELSE 5 END, publish_time DESC';
        query += ' LIMIT ? OFFSET ?';
        params.push(limitNum, offset);

        const [rows] = await pool.query(query, params);
        const [countResult] = await pool.query(countQuery, countParams);

        res.json({
            success: true,
            data: rows,
            pagination: {
                total: countResult[0].total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(countResult[0].total / limitNum)
            }
        });
    } catch (error) {
        console.error('获取通知列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取通知列表失败'
        });
    }
});

// 获取单个通知详情
app.get('/api/notifications/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM notifications WHERE id = ? AND status = "published"',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该通知'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('获取通知详情失败:', error);
        res.status(500).json({
            success: false,
            message: '获取通知详情失败'
        });
    }
});

// 获取当前有效的通知（用于首页展示）
app.get('/api/notifications/active/list', async (req, res) => {
    try {
        const { limit = 5 } = req.query;
        const limitNum = Math.min(20, Math.max(1, parseInt(limit) || 5));

        const [rows] = await pool.query(`
            SELECT * FROM notifications
            WHERE status = 'published'
            AND (expire_time IS NULL OR expire_time > NOW())
            ORDER BY CASE priority 
                WHEN 'urgent' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'normal' THEN 3 
                WHEN 'low' THEN 4 
                ELSE 5 
            END, publish_time DESC
            LIMIT ?
        `, [limitNum]);

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('获取有效通知失败:', error);
        res.status(500).json({
            success: false,
            message: '获取有效通知失败'
        });
    }
});

// 用户相关API
app.get('/api/users/:id', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT id, username, email, phone, avatar FROM users WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到用户'
            });
        }
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('获取用户信息失败:', error);
        res.status(500).json({
            success: false,
            message: '获取用户信息失败'
        });
    }
});

// 订单相关API
app.get('/api/orders', async (req, res) => {
    try {
        const userId = req.query.userId;
        let query = 'SELECT * FROM orders';
        let params = [];

        if (userId) {
            query += ' WHERE user_id = ?';
            params.push(userId);
        }

        query += ' ORDER BY created_at DESC';

        const [rows] = await pool.execute(query, params);
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('获取订单数据失败:', error);
        res.status(500).json({
            success: false,
            message: '获取订单数据失败'
        });
    }
});

// 创建订单
app.post('/api/orders', async (req, res) => {
    try {
        const { userId, ticketType, quantity, totalPrice, visitDate, visitorInfo } = req.body;

        const [result] = await pool.execute(
            'INSERT INTO orders (user_id, ticket_type, quantity, total_price, visit_date, visitor_info, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, ticketType, quantity, totalPrice, visitDate, JSON.stringify(visitorInfo), 'pending']
        );

        res.json({
            success: true,
            data: {
                id: result.insertId,
                orderNumber: `ZOO${Date.now()}${result.insertId}`
            }
        });
    } catch (error) {
        console.error('创建订单失败:', error);
        res.status(500).json({
            success: false,
            message: '创建订单失败'
        });
    }
});

// 收藏相关API
app.get('/api/favorites/:userId', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT a.* FROM animals a JOIN favorites f ON a.id = f.animal_id WHERE f.user_id = ?',
            [req.params.userId]
        );
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('获取收藏列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取收藏列表失败'
        });
    }
});

app.post('/api/favorites', async (req, res) => {
    try {
        const { userId, animalId } = req.body;

        // 检查是否已收藏
        const [existing] = await pool.execute(
            'SELECT id FROM favorites WHERE user_id = ? AND animal_id = ?',
            [userId, animalId]
        );

        if (existing.length > 0) {
            return res.json({
                success: false,
                message: '已收藏该动物'
            });
        }

        await pool.execute(
            'INSERT INTO favorites (user_id, animal_id) VALUES (?, ?)',
            [userId, animalId]
        );

        res.json({
            success: true,
            message: '收藏成功'
        });
    } catch (error) {
        console.error('添加收藏失败:', error);
        res.status(500).json({
            success: false,
            message: '添加收藏失败'
        });
    }
});

app.delete('/api/favorites', async (req, res) => {
    try {
        const { userId, animalId } = req.body;

        await pool.execute(
            'DELETE FROM favorites WHERE user_id = ? AND animal_id = ?',
            [userId, animalId]
        );

        res.json({
            success: true,
            message: '取消收藏成功'
        });
    } catch (error) {
        console.error('取消收藏失败:', error);
        res.status(500).json({
            success: false,
            message: '取消收藏失败'
        });
    }
});

// ===== 用户相关API =====

// 用户注册
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, phone } = req.body;

        // 验证必填字段
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名、邮箱和密码为必填项'
            });
        }

        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: '请输入有效的邮箱地址'
            });
        }

        // 验证密码长度
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: '密码长度至少为6位'
            });
        }

        const result = await registerUser(pool, username, email, password, phone);
        res.json(result);
    } catch (error) {
        console.error('用户注册错误:', error);
        res.status(500).json({
            success: false,
            message: '注册失败，请稍后重试'
        });
    }
});

// 用户登录
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '请提供用户名和密码'
            });
        }

        const result = await loginUser(pool, username, password);
        res.json(result);
    } catch (error) {
        console.error('用户登录错误:', error);
        res.status(500).json({
            success: false,
            message: '登录失败，请稍后重试'
        });
    }
});

// 获取当前用户信息
app.get('/api/auth/profile', requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, username, email, phone, avatar, created_at FROM users WHERE id = ?',
            [req.user.userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('获取用户信息错误:', error);
        res.status(500).json({
            success: false,
            message: '获取用户信息失败'
        });
    }
});

// 更新用户信息
app.put('/api/auth/profile', requireAuth, async (req, res) => {
    try {
        const { email, phone, avatar } = req.body;
        const userId = req.user.userId;

        // 验证邮箱格式
        if (email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({
                    success: false,
                    message: '请输入有效的邮箱地址'
                });
            }
        }

        const [result] = await pool.execute(
            'UPDATE users SET email = COALESCE(?, email), phone = COALESCE(?, phone), avatar = COALESCE(?, avatar) WHERE id = ?',
            [email, phone, avatar, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        res.json({
            success: true,
            message: '用户信息更新成功'
        });
    } catch (error) {
        console.error('更新用户信息错误:', error);
        res.status(500).json({
            success: false,
            message: '更新用户信息失败'
        });
    }
});

// ===== 管理员相关API =====

// 管理员登录
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '请提供用户名和密码'
            });
        }

        const result = await loginAdmin(pool, username, password);
        res.json(result);
    } catch (error) {
        console.error('管理员登录错误:', error);
        res.status(500).json({
            success: false,
            message: '登录失败，请稍后重试'
        });
    }
});

// 获取管理员信息
app.get('/api/admin/profile', requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, username, email, created_at FROM users WHERE id = ?',
            [req.user.userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '管理员信息不存在'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('获取管理员信息错误:', error);
        res.status(500).json({
            success: false,
            message: '获取管理员信息失败'
        });
    }
});

// ===== 动物管理API（需要管理员权限） =====

// 添加动物
app.post('/api/admin/animals', requireAdmin, async (req, res) => {
    try {
        const {
            name, scientific_name, category, habitat, diet, lifespan,
            conservation_status, description, story_title, story_content,
            image_url, fun_facts, characteristics, behavior
        } = req.body;

        // 验证必填字段
        if (!name || !category) {
            return res.status(400).json({
                success: false,
                message: '动物名称和分类为必填项'
            });
        }

        const [result] = await pool.execute(`
            INSERT INTO animals (
                name, scientific_name, category, habitat, diet, lifespan,
                conservation_status, description, story_title, story_content,
                image_url, fun_facts, characteristics, behavior
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            name, scientific_name, category, habitat, diet, lifespan,
            conservation_status, description, story_title, story_content,
            image_url, fun_facts, characteristics, behavior
        ]);

        res.json({
            success: true,
            message: '动物添加成功',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('添加动物失败:', error);
        res.status(500).json({
            success: false,
            message: '添加动物失败'
        });
    }
});

// 更新动物信息
app.put('/api/admin/animals/:id', requireAdmin, async (req, res) => {
    try {
        const animalId = req.params.id;
        const {
            name, scientific_name, category, habitat, diet, lifespan,
            conservation_status, description, story_title, story_content,
            image_url, fun_facts, characteristics, behavior
        } = req.body;

        const [result] = await pool.execute(`
            UPDATE animals SET
                name = ?, scientific_name = ?, category = ?, habitat = ?, diet = ?, lifespan = ?,
                conservation_status = ?, description = ?, story_title = ?, story_content = ?,
                image_url = ?, fun_facts = ?, characteristics = ?, behavior = ?
            WHERE id = ?
        `, [
            name, scientific_name, category, habitat, diet, lifespan,
            conservation_status, description, story_title, story_content,
            image_url, fun_facts, characteristics, behavior, animalId
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该动物'
            });
        }

        res.json({
            success: true,
            message: '动物信息更新成功'
        });
    } catch (error) {
        console.error('更新动物信息失败:', error);
        res.status(500).json({
            success: false,
            message: '更新动物信息失败'
        });
    }
});

// 删除动物
app.delete('/api/admin/animals/:id', requireAdmin, async (req, res) => {
    try {
        const animalId = req.params.id;

        // 先删除相关的收藏记录
        await pool.execute('DELETE FROM favorites WHERE animal_id = ?', [animalId]);

        // 再删除动物记录
        const [result] = await pool.execute('DELETE FROM animals WHERE id = ?', [animalId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该动物'
            });
        }

        res.json({
            success: true,
            message: '动物删除成功'
        });
    } catch (error) {
        console.error('删除动物失败:', error);
        res.status(500).json({
            success: false,
            message: '删除动物失败'
        });
    }
});

// 上传动物图片
app.post('/api/admin/animals/:id/upload-image', requireAdmin, upload.single('image'), async (req, res) => {
    try {
        const animalId = req.params.id;

        // 检查是否有文件上传
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: '请选择要上传的图片文件'
            });
        }

        // 验证动物是否存在
        const [rows] = await pool.execute('SELECT * FROM animals WHERE id = ?', [animalId]);
        if (rows.length === 0) {
            // 删除已上传的文件
            fs.unlinkSync(req.file.path);
            return res.status(404).json({
                success: false,
                message: '未找到该动物'
            });
        }

        // 构建图片URL（相对于网站根目录）
        const imageUrl = `/images/animals/${req.file.filename}`;

        // 更新动物的图片URL
        await pool.execute('UPDATE animals SET image_url = ? WHERE id = ?', [imageUrl, animalId]);

        res.json({
            success: true,
            message: '图片上传成功',
            data: {
                imageUrl: imageUrl,
                filename: req.file.filename
            }
        });
    } catch (error) {
        console.error('上传图片失败:', error);
        // 如果有文件上传，删除它
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            success: false,
            message: '上传图片失败'
        });
    }
});

// ===== 票价管理API（需要管理员权限） =====

// 添加票价
app.post('/api/admin/prices', requireAdmin, async (req, res) => {
    try {
        const { ticket_type, price, description, peak_season_price, off_season_price } = req.body;

        if (!ticket_type || !price) {
            return res.status(400).json({
                success: false,
                message: '票种名称和价格不能为空'
            });
        }

        const [result] = await pool.execute(`
            INSERT INTO ticket_prices (ticket_type, price, description, peak_season_price, off_season_price)
            VALUES (?, ?, ?, ?, ?)
        `, [ticket_type, price, description, peak_season_price || price, off_season_price || price]);

        res.json({
            success: true,
            message: '票价添加成功',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('添加票价失败:', error);
        res.status(500).json({
            success: false,
            message: '添加票价失败'
        });
    }
});

// 更新票价
app.put('/api/admin/prices/:id', requireAdmin, async (req, res) => {
    try {
        const priceId = req.params.id;
        const { ticket_type, price, description, peak_season_price, off_season_price } = req.body;

        const [result] = await pool.execute(`
            UPDATE ticket_prices SET
                ticket_type = ?, price = ?, description = ?, peak_season_price = ?, off_season_price = ?
            WHERE id = ?
        `, [ticket_type, price, description, peak_season_price || price, off_season_price || price, priceId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该票价'
            });
        }

        res.json({
            success: true,
            message: '票价更新成功'
        });
    } catch (error) {
        console.error('更新票价失败:', error);
        res.status(500).json({
            success: false,
            message: '更新票价失败'
        });
    }
});

// 删除票价
app.delete('/api/admin/prices/:id', requireAdmin, async (req, res) => {
    try {
        const priceId = req.params.id;

        const [result] = await pool.execute('DELETE FROM ticket_prices WHERE id = ?', [priceId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该票价'
            });
        }

        res.json({
            success: true,
            message: '票价删除成功'
        });
    } catch (error) {
        console.error('删除票价失败:', error);
        res.status(500).json({
            success: false,
            message: '删除票价失败'
        });
    }
});

// ===== 通知管理API（需要管理员权限） =====

// 获取所有通知（包括草稿和已过期，管理员专用）
app.get('/api/admin/notifications', requireAdmin, async (req, res) => {
    try {
        const { type, status, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let query = 'SELECT n.*, u.username as creator_name FROM notifications n LEFT JOIN users u ON n.created_by = u.id WHERE 1=1';
        let countQuery = 'SELECT COUNT(*) as total FROM notifications WHERE 1=1';
        let params = [];
        let countParams = [];

        // 类型筛选
        if (type) {
            query += ' AND n.type = ?';
            countQuery += ' AND type = ?';
            params.push(type);
            countParams.push(type);
        }

        // 状态筛选
        if (status) {
            query += ' AND n.status = ?';
            countQuery += ' AND status = ?';
            params.push(status);
            countParams.push(status);
        }

        query += ' ORDER BY n.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [rows] = await pool.execute(query, params);
        const [countResult] = await pool.execute(countQuery, countParams);

        res.json({
            success: true,
            data: rows,
            pagination: {
                total: countResult[0].total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(countResult[0].total / limit)
            }
        });
    } catch (error) {
        console.error('获取通知列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取通知列表失败'
        });
    }
});

// 创建通知
app.post('/api/admin/notifications', requireAdmin, async (req, res) => {
    try {
        const { title, content, type, priority, publish_time, expire_time } = req.body;
        const userId = req.user.userId;

        // 验证必填字段
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: '标题和内容为必填项'
            });
        }

        const [result] = await pool.execute(`
            INSERT INTO notifications (title, content, type, priority, status, publish_time, expire_time, created_by)
            VALUES (?, ?, ?, ?, 'draft', ?, ?, ?)
        `, [
            title,
            content,
            type || 'general',
            priority || 'normal',
            publish_time || null,
            expire_time || null,
            userId
        ]);

        res.json({
            success: true,
            message: '通知创建成功',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('创建通知失败:', error);
        res.status(500).json({
            success: false,
            message: '创建通知失败'
        });
    }
});

// 更新通知
app.put('/api/admin/notifications/:id', requireAdmin, async (req, res) => {
    try {
        const notificationId = req.params.id;
        const { title, content, type, priority, publish_time, expire_time } = req.body;

        // 验证通知是否存在
        const [existing] = await pool.execute('SELECT * FROM notifications WHERE id = ?', [notificationId]);
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该通知'
            });
        }

        const [result] = await pool.execute(`
            UPDATE notifications SET
                title = ?, content = ?, type = ?, priority = ?,
                publish_time = ?, expire_time = ?
            WHERE id = ?
        `, [
            title || existing[0].title,
            content || existing[0].content,
            type || existing[0].type,
            priority || existing[0].priority,
            publish_time !== undefined ? publish_time : existing[0].publish_time,
            expire_time !== undefined ? expire_time : existing[0].expire_time,
            notificationId
        ]);

        res.json({
            success: true,
            message: '通知更新成功'
        });
    } catch (error) {
        console.error('更新通知失败:', error);
        res.status(500).json({
            success: false,
            message: '更新通知失败'
        });
    }
});

// 发布通知
app.put('/api/admin/notifications/:id/publish', requireAdmin, async (req, res) => {
    try {
        const notificationId = req.params.id;

        const [result] = await pool.execute(`
            UPDATE notifications SET
                status = 'published',
                publish_time = COALESCE(publish_time, NOW())
            WHERE id = ?
        `, [notificationId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该通知'
            });
        }

        res.json({
            success: true,
            message: '通知发布成功'
        });
    } catch (error) {
        console.error('发布通知失败:', error);
        res.status(500).json({
            success: false,
            message: '发布通知失败'
        });
    }
});

// 撤回通知
app.put('/api/admin/notifications/:id/withdraw', requireAdmin, async (req, res) => {
    try {
        const notificationId = req.params.id;

        const [result] = await pool.execute(`
            UPDATE notifications SET status = 'withdrawn' WHERE id = ?
        `, [notificationId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该通知'
            });
        }

        res.json({
            success: true,
            message: '通知撤回成功'
        });
    } catch (error) {
        console.error('撤回通知失败:', error);
        res.status(500).json({
            success: false,
            message: '撤回通知失败'
        });
    }
});

// 删除通知
app.delete('/api/admin/notifications/:id', requireAdmin, async (req, res) => {
    try {
        const notificationId = req.params.id;

        const [result] = await pool.execute('DELETE FROM notifications WHERE id = ?', [notificationId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该通知'
            });
        }

        res.json({
            success: true,
            message: '通知删除成功'
        });
    } catch (error) {
        console.error('删除通知失败:', error);
        res.status(500).json({
            success: false,
            message: '删除通知失败'
        });
    }
});

// ===== 数据统计API =====

// 获取统计数据（需要管理员权限）
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
        // 获取各类统计
        const [animalCount] = await pool.execute('SELECT COUNT(*) as count FROM animals');
        const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM users');
        const [orderCount] = await pool.execute('SELECT COUNT(*) as count FROM orders');
        const [priceCount] = await pool.execute('SELECT COUNT(*) as count FROM ticket_prices');
        const [favoriteCount] = await pool.execute('SELECT COUNT(*) as count FROM favorites');

        // 获取订单统计
        const [orderStats] = await pool.execute(`
            SELECT status, COUNT(*) as count
            FROM orders
            GROUP BY status
        `);

        // 获取今日订单数
        const [todayOrders] = await pool.execute(`
            SELECT COUNT(*) as count
            FROM orders
            WHERE DATE(created_at) = CURDATE()
        `);

        res.json({
            success: true,
            data: {
                totalAnimals: animalCount[0].count,
                totalUsers: userCount[0].count,
                totalOrders: orderCount[0].count,
                totalPrices: priceCount[0].count,
                totalFavorites: favoriteCount[0].count,
                todayOrders: todayOrders[0].count,
                orderStatusStats: orderStats
            }
        });
    } catch (error) {
        console.error('获取统计数据失败:', error);
        res.status(500).json({
            success: false,
            message: '获取统计数据失败'
        });
    }
});

// 默认路由 - 返回主页
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 启动服务器
app.listen(PORT, async () => {
    console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
    await testConnection();
});

module.exports = app;