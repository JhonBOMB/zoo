const mysql = require('mysql2/promise');
require('dotenv').config();

// 数据库配置
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'beijing_zoo'
};

async function initNotifications() {
    let connection;

    try {
        // 连接数据库
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ 已连接到数据库');

        // 创建通知表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(200) NOT NULL COMMENT '通知标题',
                content TEXT NOT NULL COMMENT '通知内容',
                type ENUM('weather', 'event', 'emergency', 'promotion', 'general') DEFAULT 'general' COMMENT '通知类型',
                priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal' COMMENT '优先级',
                status ENUM('draft', 'published', 'expired', 'withdrawn') DEFAULT 'draft' COMMENT '状态',
                publish_time TIMESTAMP NULL COMMENT '发布时间',
                expire_time TIMESTAMP NULL COMMENT '过期时间',
                created_by INT NOT NULL COMMENT '创建人ID',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ notifications 表创建成功');

        // 创建索引 (MySQL 5.7+ 不支持 IF NOT EXISTS，需要捕获错误)
        try {
            await connection.execute(`
                CREATE INDEX idx_status_publish ON notifications(status, publish_time)
            `);
            console.log('✅ idx_status_publish 索引创建成功');
        } catch (err) {
            if (err.code !== 'ER_DUP_KEYNAME') throw err;
        }

        try {
            await connection.execute(`
                CREATE INDEX idx_type ON notifications(type)
            `);
            console.log('✅ idx_type 索引创建成功');
        } catch (err) {
            if (err.code !== 'ER_DUP_KEYNAME') throw err;
        }

        try {
            await connection.execute(`
                CREATE INDEX idx_priority ON notifications(priority)
            `);
            console.log('✅ idx_priority 索引创建成功');
        } catch (err) {
            if (err.code !== 'ER_DUP_KEYNAME') throw err;
        }
        console.log('✅ 所有索引创建完成');

        // 插入示例通知数据
        const now = new Date();
        const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7天后

        // 获取管理员ID
        const [adminRows] = await connection.execute(
            'SELECT id FROM users WHERE is_admin = TRUE LIMIT 1'
        );

        if (adminRows.length === 0) {
            console.log('⚠️ 未找到管理员用户，请先运行 init-database.js');
            return;
        }

        const adminId = adminRows[0].id;

        // 插入示例通知
        const notifications = [
            {
                title: '🌧️ 明日因天气原因部分场馆暂停开放',
                content: '各位游客，由于明日天气预报有大雨，为确保游客安全，以下场馆将暂停开放：大熊猫馆、狮虎山、猴山。其他场馆正常开放。给您带来的不便，敬请谅解。',
                type: 'weather',
                priority: 'urgent',
                status: 'published',
                publish_time: now,
                expire_time: futureDate
            },
            {
                title: '🎉 春节特别活动：红包雨来袭',
                content: '新春佳节，北京动物园推出"红包雨"活动！2月1日-2月15日期间，每天上午10点和下午3点，在园区内指定区域发放现金红包，最高可达200元！欢迎参与！',
                type: 'event',
                priority: 'high',
                status: 'published',
                publish_time: now,
                expire_time: futureDate
            },
            {
                title: '⚠️ 紧急通知：熊猫宝宝命名投票开始',
                content: '我园大熊猫"花花"于上月诞下一只可爱的熊猫宝宝！现向全社会征集名字，投票时间截止至本月底。快来为熊猫宝宝起个好名字吧！',
                type: 'emergency',
                priority: 'high',
                status: 'published',
                publish_time: now,
                expire_time: futureDate
            },
            {
                title: '💰 儿童票限时优惠',
                content: '即日起至月底，儿童票（1.2米以下）享受5折优惠！原价60元，现仅需30元。数量有限，先到先得！',
                type: 'promotion',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate
            },
            {
                title: '📢 园区导览系统升级公告',
                content: '为提升游客体验，我园将于本周末对园区导览系统进行升级。升级期间，部分电子导览功能可能暂时无法使用，建议提前下载离线地图。感谢您的理解与支持！',
                type: 'general',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate
            }
        ];

        for (const notif of notifications) {
            await connection.execute(`
                INSERT INTO notifications (title, content, type, priority, status, publish_time, expire_time, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                notif.title,
                notif.content,
                notif.type,
                notif.priority,
                notif.status,
                notif.publish_time,
                notif.expire_time,
                adminId
            ]);
        }
        console.log(`✅ 成功插入 ${notifications.length} 条示例通知数据`);

        console.log('\n🎉 通知模块数据库初始化完成！');
        console.log('📋 通知类型:');
        console.log('  - weather: 天气通知');
        console.log('  - event: 活动通知');
        console.log('  - emergency: 紧急通知');
        console.log('  - promotion: 促销通知');
        console.log('  - general: 一般通知');

    } catch (error) {
        console.error('❌ 初始化失败:', error.message);
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('\n💡 访问被拒绝，请检查数据库配置');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('\n💡 数据库不存在，请先运行 init-database.js');
        } else {
            console.error(error);
        }
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// 运行初始化
initNotifications();
