const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
    try {
        // 测试数据库连接
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'beijing_zoo'
        });

        console.log('✅ MySQL数据库连接成功！');

        // 测试查询
        const [rows] = await connection.execute('SELECT COUNT(*) as count FROM animals');
        console.log(`📊 动物表中有 ${rows[0].count} 条记录`);

        const [userRows] = await connection.execute('SELECT COUNT(*) as count FROM users');
        console.log(`👥 用户表中有 ${userRows[0].count} 条记录`);

        const [priceRows] = await connection.execute('SELECT COUNT(*) as count FROM ticket_prices');
        console.log(`🎫 票价表中有 ${priceRows[0].count} 条记录`);

        // 显示一些示例数据
        const [sampleAnimals] = await connection.execute('SELECT name, category FROM animals LIMIT 5');
        console.log('\n🐾 示例动物数据:');
        sampleAnimals.forEach(animal => {
            console.log(`  - ${animal.name} (${animal.category})`);
        });

        // 显示票价数据
        const [prices] = await connection.execute('SELECT ticket_type, price FROM ticket_prices');
        console.log('\n💰 票价信息:');
        prices.forEach(price => {
            console.log(`  - ${price.ticket_type}: ¥${price.price}`);
        });

        await connection.end();
        console.log('\n🎉 数据库测试完成！');

    } catch (error) {
        console.error('❌ 数据库连接失败:', error.message);
        console.log('\n💡 请检查:');
        console.log('  1. MySQL服务是否已启动');
        console.log('  2. .env文件中的数据库配置是否正确');
        console.log('  3. 用户名和密码是否正确');
        console.log('  4. 数据库是否已创建');
        process.exit(1);
    }
}

// 运行测试
testConnection();