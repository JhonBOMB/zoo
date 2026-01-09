const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// 数据库配置
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'beijing_zoo'
};

// 初始用户数据
const initialUsers = [
    {
        username: 'admin',
        email: 'admin@beijingzoo.com',
        password: 'admin123',
        phone: '13800138000',
        is_admin: true,
        description: '系统管理员账户'
    },
    {
        username: 'zhangsan',
        email: 'zhangsan@example.com',
        password: '123456',
        phone: '13900139000',
        is_admin: false,
        description: '测试用户张三'
    },
    {
        username: 'lisi',
        email: 'lisi@example.com',
        password: '123456',
        phone: '13700137000',
        is_admin: false,
        description: '测试用户李四'
    },
    {
        username: 'wangwu',
        email: 'wangwu@example.com',
        password: '123456',
        phone: '13600136000',
        is_admin: false,
        description: '测试用户王五'
    },
    {
        username: 'zhaoliu',
        email: 'zhaoliu@example.com',
        password: '123456',
        phone: '13500135000',
        is_admin: false,
        description: '测试用户赵六'
    },
    {
        username: 'testuser',
        email: 'test@example.com',
        password: 'test123',
        phone: '13400134000',
        is_admin: false,
        description: '测试用户账户'
    }
];

async function seedUsers() {
    let connection;

    try {
        // 连接到数据库
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ 已连接到数据库');

        console.log('📝 开始创建初始用户账号...');

        for (const user of initialUsers) {
            try {
                // 检查用户是否已存在
                const [existing] = await connection.execute(
                    'SELECT id FROM users WHERE username = ? OR email = ?',
                    [user.username, user.email]
                );

                if (existing.length > 0) {
                    console.log(`⚠️  用户 ${user.username} 已存在，跳过创建`);
                    continue;
                }

                // 密码加密
                const passwordHash = await bcrypt.hash(user.password, 10);

                // 创建用户
                await connection.execute(
                    'INSERT INTO users (username, email, password_hash, phone, is_admin, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
                    [user.username, user.email, passwordHash, user.phone, user.is_admin]
                );

                console.log(`✅ 用户 ${user.username} 创建成功`);
                console.log(`   - 邮箱: ${user.email}`);
                console.log(`   - 密码: ${user.password}`);
                console.log(`   - 类型: ${user.is_admin ? '管理员' : '普通用户'}`);
                console.log(`   - 描述: ${user.description}`);
                console.log('');

            } catch (error) {
                console.error(`❌ 创建用户 ${user.username} 失败:`, error.message);
            }
        }

        console.log('🎉 初始用户账号创建完成！');
        console.log('');
        console.log('📋 账号列表:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        initialUsers.forEach(user => {
            console.log(`👤 ${user.username}`);
            console.log(`   邮箱: ${user.email}`);
            console.log(`   密码: ${user.password}`);
            console.log(`   手机: ${user.phone}`);
            console.log(`   类型: ${user.is_admin ? '🔧 管理员' : '👥 普通用户'}`);
            console.log('');
        });

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('💡 使用说明:');
        console.log('- 管理员账户可以访问后台管理功能');
        console.log('- 普通用户可以购票、收藏动物等');
        console.log('- 所有账户的初始密码都是简单密码，仅用于测试');
        console.log('- 建议在生产环境中使用更复杂的密码');

    } catch (error) {
        console.error('❌ 数据库连接失败:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('✅ 数据库连接已关闭');
        }
    }
}

// 执行脚本
if (require.main === module) {
    seedUsers();
}

module.exports = { seedUsers };