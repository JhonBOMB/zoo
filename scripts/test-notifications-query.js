const mysql = require('mysql2/promise');
require('dotenv').config();

async function testNotifications() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'beijing_zoo'
    });

    try {
        console.log('测试1: 最简单的查询');
        const [rows1] = await connection.query(`
            SELECT * FROM notifications WHERE status = 'published' LIMIT 5
        `);
        console.log(`✅ 查询成功，找到 ${rows1.length} 条通知\n`);

        console.log('测试2: 使用execute + 参数化');
        const [rows2] = await connection.execute(`
            SELECT * FROM notifications WHERE status = ? LIMIT ?
        `, ['published', 5]);
        console.log(`✅ 查询成功，找到 ${rows2.length} 条通知\n`);

        console.log('测试3: 带ORDER BY的查询');
        const [rows3] = await connection.query(`
            SELECT * FROM notifications 
            WHERE status = 'published'
            ORDER BY id DESC
            LIMIT 5
        `);
        console.log(`✅ 查询成功，找到 ${rows3.length} 条通知\n`);

        rows3.forEach((row, index) => {
            console.log(`${index + 1}. [${row.priority}] ${row.title}`);
        });

    } catch (error) {
        console.error('❌ 错误:', error.message);
    } finally {
        await connection.end();
    }
}

testNotifications();
