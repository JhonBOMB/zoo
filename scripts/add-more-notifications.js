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

async function addMoreNotifications() {
    let connection;

    try {
        // 连接数据库
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ 已连接到数据库');

        // 获取管理员ID
        const [adminRows] = await connection.execute(
            'SELECT id FROM users WHERE is_admin = TRUE LIMIT 1'
        );

        if (adminRows.length === 0) {
            console.log('❌ 未找到管理员用户');
            return;
        }

        const adminId = adminRows[0].id;
        const now = new Date();
        const futureDate7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7天后
        const futureDate30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30天后

        // 额外的通知数据
        const moreNotifications = [
            {
                title: '🌸 春季赏花指南：园内樱花即将盛开',
                content: '预计本周末，动物园内的樱花将进入最佳观赏期。主要观赏区域包括：东门樱花大道、熊猫馆周边、湖畔小径。建议游客错峰游览，避开周末高峰期。同时，请文明赏花，不要攀折花枝。',
                type: 'event',
                priority: 'high',
                status: 'published',
                publish_time: now,
                expire_time: futureDate7
            },
            {
                title: '🐼 大熊猫"萌萌"生日会邀请函',
                content: '我园明星大熊猫"萌萌"即将迎来5岁生日！将于本周六上午10点在熊猫馆举办生日庆祝活动。届时将有饲养员为"萌萌"准备特制生日蛋糕，欢迎游客前来观看并送上祝福。',
                type: 'event',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate7
            },
            {
                title: '⚡ 紧急通知：海洋馆临时闭馆维护',
                content: '因设备检修需要，海洋馆将于今日下午2点至5点临时闭馆。期间海洋馆内所有展区暂停开放，已购买海洋馆门票的游客可改期使用或申请退款。给您带来不便，敬请谅解。',
                type: 'emergency',
                priority: 'urgent',
                status: 'published',
                publish_time: now,
                expire_time: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000) // 1天后
            },
            {
                title: '🎓 暑期夏令营开始招募啦',
                content: '北京动物园2025年暑期夏令营现已开放报名！活动包括：动物知识讲座、饲养员体验、夜游动物园等精彩内容。适合7-14岁青少年参加，名额有限，先到先得。详情请访问官网或拨打咨询电话。',
                type: 'event',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate30
            },
            {
                title: '🎫 会员日特惠：年卡8折优惠',
                content: '每月20日为会员日！即日起至本月底，购买动物园年卡享受8折优惠，原价380元，现仅需304元。年卡权益包括：全年无限次入园、专属通道、会员专享活动等。欢迎办理！',
                type: 'promotion',
                priority: 'high',
                status: 'published',
                publish_time: now,
                expire_time: futureDate7
            },
            {
                title: '🦁 狮虎山展区升级改造完成',
                content: '经过3个月的精心改造，狮虎山展区焕然一新！新展区采用现代化设计理念，为动物提供更接近自然的生活环境。同时增设了观景平台和科普展板，让游客能够更近距离、更安全地观赏这些威猛的大型猫科动物。',
                type: 'general',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate30
            },
            {
                title: '☀️ 高温预警：请做好防暑准备',
                content: '根据天气预报，未来三天北京将持续高温，最高气温可达35℃。提醒游客做好防暑降温措施：携带遮阳伞、涂抹防晒霜、及时补充水分。园内设有多处休息点和饮水点，如有不适请立即联系工作人员。',
                type: 'weather',
                priority: 'high',
                status: 'published',
                publish_time: now,
                expire_time: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) // 3天后
            },
            {
                title: '🎉 国庆黄金周活动预告',
                content: '国庆假期即将到来，动物园为大家准备了丰富多彩的活动：动物科普讲座、亲子互动游戏、摄影比赛等。同时延长开放时间至晚上8点。建议提前网上购票，避免现场排队。',
                type: 'event',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate30
            },
            {
                title: '🌳 环保倡议：共建绿色动物园',
                content: '为了给动物营造更好的生活环境，我们倡议游客践行绿色游园：使用环保袋、垃圾分类投放、节约用水、爱护花草树木。让我们携手共建美丽、和谐的绿色动物园！',
                type: 'general',
                priority: 'low',
                status: 'published',
                publish_time: now,
                expire_time: futureDate30
            },
            {
                title: '🎁 关注公众号，领取免费观光车票',
                content: '关注"北京动物园"官方微信公众号，即可免费领取园区观光车体验券一张！观光车线路覆盖主要场馆，为您的游览提供便利。数量有限，先到先得，快来扫码关注吧！',
                type: 'promotion',
                priority: 'normal',
                status: 'published',
                publish_time: now,
                expire_time: futureDate30
            }
        ];

        // 插入通知
        let insertCount = 0;
        for (const notif of moreNotifications) {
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
            insertCount++;
        }

        console.log(`✅ 成功添加 ${insertCount} 条新通知`);
        console.log('\n📊 通知统计：');
        console.log('  - 天气通知：2条');
        console.log('  - 活动通知：4条');
        console.log('  - 紧急通知：1条');
        console.log('  - 促销通知：2条');
        console.log('  - 一般通知：2条');

    } catch (error) {
        console.error('❌ 添加通知失败:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// 运行脚本
addMoreNotifications();
