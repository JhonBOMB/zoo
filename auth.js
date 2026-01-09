const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here';

// 管理员登录验证
async function loginAdmin(pool, username, password) {
    try {
        // 查询管理员用户
        const [rows] = await pool.execute(
            'SELECT id, username, password_hash, is_admin FROM users WHERE username = ? AND is_admin = TRUE',
            [username]
        );

        if (rows.length === 0) {
            return { success: false, message: '管理员用户不存在' };
        }

        const user = rows[0];

        // 验证密码
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return { success: false, message: '密码错误' };
        }

        // 生成JWT令牌
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                isAdmin: true
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return {
            success: true,
            token: token,
            user: {
                id: user.id,
                username: user.username,
                isAdmin: true
            }
        };
    } catch (error) {
        console.error('管理员登录错误:', error);
        return { success: false, message: '登录失败，请稍后重试' };
    }
}

// 验证JWT令牌
function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return { success: true, user: decoded };
    } catch (error) {
        return { success: false, message: '令牌无效或已过期' };
    }
}

// 管理员权限验证中间件
function requireAdmin(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({
            success: false,
            message: '未提供访问令牌'
        });
    }

    const result = verifyToken(token);
    if (!result.success) {
        return res.status(401).json({
            success: false,
            message: result.message
        });
    }

    if (!result.user.isAdmin) {
        return res.status(403).json({
            success: false,
            message: '需要管理员权限'
        });
    }

    req.user = result.user;
    next();
}

// 普通用户注册
async function registerUser(pool, username, email, password, phone = null) {
    try {
        // 检查用户名是否已存在
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            return { success: false, message: '用户名或邮箱已存在' };
        }

        // 密码加密
        const passwordHash = await bcrypt.hash(password, 10);

        // 创建用户
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash, phone, is_admin, created_at) VALUES (?, ?, ?, ?, FALSE, NOW())',
            [username, email, passwordHash, phone]
        );

        // 生成JWT令牌
        const token = jwt.sign(
            {
                userId: result.insertId,
                username: username,
                isAdmin: false
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return {
            success: true,
            token: token,
            user: {
                id: result.insertId,
                username: username,
                email: email,
                phone: phone,
                isAdmin: false
            }
        };
    } catch (error) {
        console.error('用户注册错误:', error);
        return { success: false, message: '注册失败，请稍后重试' };
    }
}

// 普通用户登录
async function loginUser(pool, username, password) {
    try {
        // 查询用户（包括管理员）
        const [rows] = await pool.execute(
            'SELECT id, username, email, password_hash, phone, is_admin FROM users WHERE username = ? OR email = ?',
            [username, username]
        );

        if (rows.length === 0) {
            return { success: false, message: '用户不存在' };
        }

        const user = rows[0];

        // 验证密码
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return { success: false, message: '密码错误' };
        }

        // 生成JWT令牌
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                email: user.email,
                isAdmin: user.is_admin
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return {
            success: true,
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                isAdmin: user.is_admin
            }
        };
    } catch (error) {
        console.error('用户登录错误:', error);
        return { success: false, message: '登录失败，请稍后重试' };
    }
}

// 普通用户权限验证中间件（可选）
function requireAuth(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({
            success: false,
            message: '未提供访问令牌'
        });
    }

    const result = verifyToken(token);
    if (!result.success) {
        return res.status(401).json({
            success: false,
            message: result.message
        });
    }

    req.user = result.user;
    next();
}

// 可选的用户权限验证（不强制登录）
function optionalAuth(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
        const result = verifyToken(token);
        if (result.success) {
            req.user = result.user;
        }
    }

    next();
}

module.exports = {
    loginAdmin,
    registerUser,
    loginUser,
    verifyToken,
    requireAdmin,
    requireAuth,
    optionalAuth
};