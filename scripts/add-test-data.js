const mysql = require('mysql2/promise');
require('dotenv').config();

async function addTestData() {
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

        // 添加测试动物数据
        const animals = [
            {
                name: '大熊猫萌兰',
                scientific_name: 'Ailuropoda melanoleuca',
                category: '珍稀哺乳动物',
                habitat: '中国西南部山区',
                diet: '竹子',
                lifespan: '20-30年',
                conservation_status: '易危',
                description: '大熊猫是中国的国宝，萌兰是北京动物园的明星动物。',
                story_title: '萌兰的成长故事',
                story_content: '萌兰出生于2015年，是一只活泼可爱的大熊猫...',
                image_url: 'images/animals/panda-1.jpg',
                fun_facts: '["大熊猫每天要花14个小时吃竹子", "大熊猫的爪子有6个指头"]',
                characteristics: '["黑白相间的毛色", "圆滚滚的身体", "可爱的黑眼圈"]'
            },
            {
                name: '金丝猴',
                scientific_name: 'Rhinopithecus roxellana',
                category: '珍稀灵长类',
                habitat: '中国中部山区',
                diet: '植物、果实',
                lifespan: '20-25年',
                conservation_status: '濒危',
                description: '金丝猴是中国特有的珍稀灵长类动物。',
                story_title: '金丝猴的保护故事',
                story_content: '金丝猴曾经面临严重的生存威胁，通过保护措施...',
                image_url: 'images/animals/golden-monkey-1.jpg',
                fun_facts: '["金丝猴的毛发呈金黄色", "群体生活，有严格的社会等级"]',
                characteristics: '["金黄色的长毛", "蓝色的面孔", "短尾巴"]'
            },
            {
                name: '东北虎',
                scientific_name: 'Panthera tigris altaica',
                category: '大型猫科动物',
                habitat: '东北亚寒带森林',
                diet: '肉类',
                lifespan: '15-20年',
                conservation_status: '濒危',
                description: '东北虎是世界上最大的猫科动物亚种之一。',
                story_title: '东北虎的回归',
                story_content: '东北虎曾经濒临灭绝，现在数量正在缓慢恢复...',
                image_url: 'images/animals/tiger-1.jpg',
                fun_facts: '["东北虎能适应零下40度的低温", "一只成年东北虎的领地可达1000平方公里"]',
                characteristics: '["橙黄色底黑色条纹", "强壮的身体", "锋利的爪子和牙齿"]'
            }
        ];

        console.log('🐾 开始添加动物数据...');
        for (const animal of animals) {
            await connection.execute(`
                INSERT INTO animals (name, scientific_name, category, habitat, diet, lifespan,
                conservation_status, description, story_title, story_content, image_url, fun_facts, characteristics)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                animal.name, animal.scientific_name, animal.category, animal.habitat,
                animal.diet, animal.lifespan, animal.conservation_status, animal.description,
                animal.story_title, animal.story_content, animal.image_url, animal.fun_facts, animal.characteristics
            ]);
        }
        console.log(`✅ 成功添加 ${animals.length} 条动物数据`);

        // 添加票价数据
        const prices = [
            {
                ticket_type: '成人票',
                price: 50.00,
                description: '适用于18-64岁成人游客',
                peak_season_price: 60.00,
                off_season_price: 40.00
            },
            {
                ticket_type: '学生票',
                price: 25.00,
                description: '适用于全日制学生，需出示学生证',
                peak_season_price: 30.00,
                off_season_price: 20.00
            },
            {
                ticket_type: '儿童票',
                price: 20.00,
                description: '适用于6-18岁儿童',
                peak_season_price: 25.00,
                off_season_price: 15.00
            },
            {
                ticket_type: '老人票',
                price: 25.00,
                description: '适用于60-64岁老人，需出示身份证',
                peak_season_price: 30.00,
                off_season_price: 20.00
            }
        ];

        console.log('💰 开始添加票价数据...');
        for (const price of prices) {
            await connection.execute(`
                INSERT INTO ticket_prices (ticket_type, price, description, peak_season_price, off_season_price)
                VALUES (?, ?, ?, ?, ?)
            `, [
                price.ticket_type, price.price, price.description,
                price.peak_season_price, price.off_season_price
            ]);
        }
        console.log(`✅ 成功添加 ${prices.length} 条票价数据`);

        // 添加测试订单
        const orders = [
            {
                user_id: 1,
                order_number: 'ZOO20251124001',
                ticket_type: '成人票',
                quantity: 2,
                total_price: 100.00,
                visit_date: '2025-12-01',
                visitor_info: JSON.stringify([
                    { name: '张三', idNumber: '110101199001011234' },
                    { name: '李四', idNumber: '110101199002022345' }
                ]),
                status: 'paid',
                payment_method: '支付宝'
            },
            {
                user_id: 1,
                order_number: 'ZOO20251124002',
                ticket_type: '学生票',
                quantity: 1,
                total_price: 25.00,
                visit_date: '2025-12-15',
                visitor_info: JSON.stringify([
                    { name: '王五', idNumber: '110101200001011234', studentId: 'B2023001' }
                ]),
                status: 'pending',
                payment_method: '微信支付'
            }
        ];

        console.log('📋 开始添加订单数据...');
        for (const order of orders) {
            await connection.execute(`
                INSERT INTO orders (user_id, order_number, ticket_type, quantity, total_price,
                visit_date, visitor_info, status, payment_method, payment_time)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `, [
                order.user_id, order.order_number, order.ticket_type, order.quantity,
                order.total_price, order.visit_date, order.visitor_info, order.status, order.payment_method
            ]);
        }
        console.log(`✅ 成功添加 ${orders.length} 条订单数据`);

        // 添加收藏数据
        const favorites = [
            { user_id: 1, animal_id: 1 },
            { user_id: 1, animal_id: 2 }
        ];

        console.log('❤️ 开始添加收藏数据...');
        for (const favorite of favorites) {
            await connection.execute(`
                INSERT INTO favorites (user_id, animal_id) VALUES (?, ?)
            `, [favorite.user_id, favorite.animal_id]);
        }
        console.log(`✅ 成功添加 ${favorites.length} 条收藏数据`);

        console.log('\n🎉 所有测试数据添加完成！');

    } catch (error) {
        console.error('❌ 添加测试数据失败:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// 运行添加测试数据
addTestData();