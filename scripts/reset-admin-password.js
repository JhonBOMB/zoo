const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function resetAdminPassword() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'beijing_zoo'
        });

        console.log('✅ 连接到数据库');

        // 生成新的密码哈希
        const newPassword = 'admin123';
        const passwordHash = bcrypt.hashSync(newPassword, 10);

        // 更新管理员密码
        const [result] = await connection.execute(
            'UPDATE users SET password_hash = ? WHERE username = ? AND is_admin = TRUE',
            [passwordHash, 'admin']
        );

        if (result.affectedRows > 0) {
            console.log('✅ 管理员密码重置成功！');
            console.log(`📧 新密码: ${newPassword}`);
            console.log(`👤 用户名: admin`);
        } else {
            console.log('⚠️ 未找到管理员用户，正在创建...');

            // 创建新的管理员用户
            const [insertResult] = await connection.execute(
                'INSERT INTO users (username, email, password_hash, is_admin) VALUES (?, ?, ?, TRUE)',
                ['admin', 'admin@beijingzoo.com', passwordHash]
            );

            console.log('✅ 管理员用户创建成功！');
            console.log(`📧 用户名: admin`);
            console.log(`🔑 密码: ${newPassword}`);
        }

    } catch (error) {
        console.error('❌ 重置管理员密码失败:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// 运行重置
resetAdminPassword();