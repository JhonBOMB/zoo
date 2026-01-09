const mysql = require('mysql2/promise');
require('dotenv').config();

async function addMoreData() {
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

        // 添加更多动物数据
        const moreAnimals = [
            {
                name: '长颈鹿',
                scientific_name: 'Giraffa camelopardalis',
                category: '大型食草动物',
                habitat: '非洲稀树草原',
                diet: '树叶、嫩枝',
                lifespan: '20-25年',
                conservation_status: '易危',
                description: '长颈鹿是世界上最高的陆地动物，以其独特的长脖子而闻名。',
                story_title: '长颈鹿的长脖子之谜',
                story_content: '长颈鹿的长脖子不仅帮助它们吃到高处的树叶，还在求偶竞争中发挥重要作用...',
                image_url: 'images/animals/giraffe-1.jpg',
                fun_facts: '["长颈鹿的舌头长达45厘米", "长颈鹿的血压是人类的3倍", "长颈鹿很少躺下睡觉"]',
                characteristics: '["长脖子长腿", "黄褐色斑点皮毛", "短角"]',
                behavior: '长颈鹿是群居动物，通常由雌性和幼崽组成群体'
            },
            {
                name: '大象',
                scientific_name: 'Loxodonta africana',
                category: '大型哺乳动物',
                habitat: '非洲草原和森林',
                diet: '草、树叶、树皮',
                lifespan: '60-70年',
                conservation_status: '濒危',
                description: '大象是地球上最大的陆地动物，以其智慧和记忆力而著称。',
                story_title: '大象的智慧家族',
                story_content: '大象拥有出色的记忆力，能够记住几十年前的事情和地点...',
                image_url: 'images/animals/elephant-1.jpg',
                fun_facts: '["大象的鼻子有4万块肌肉", "大象能识别自己的倒影", "大象会哀悼死去的同伴"]',
                characteristics: '["长鼻子", "大耳朵", "象牙", "厚皮肤"]',
                behavior: '大象是高度社会化的动物，以家族群体生活'
            },
            {
                name: '狮子',
                scientific_name: 'Panthera leo',
                category: '大型猫科动物',
                habitat: '非洲草原',
                diet: '肉类',
                lifespan: '10-14年',
                conservation_status: '易危',
                description: '狮子是唯一群居的猫科动物，被誉为"草原之王"。',
                story_title: '狮群的王者之路',
                story_content: '狮子通过群体合作狩猎，展现了猫科动物中罕见的社会性...',
                image_url: 'images/animals/lion-1.jpg',
                fun_facts: '["狮子的吼声可以传8公里", "雄狮的鬃毛越黑越受欢迎", "狮子一天睡20个小时"]',
                characteristics: '["雄狮有鬃毛", "强壮的身体", "锋利的爪子和牙齿"]',
                behavior: '狮子是唯一群居的猫科动物，由雌狮主要负责狩猎'
            },
            {
                name: '斑马',
                scientific_name: 'Equus quagga',
                category: '奇蹄目动物',
                habitat: '非洲草原',
                diet: '草类',
                lifespan: '20-25年',
                conservation_status: '近危',
                description: '斑马以其独特的黑白条纹而闻名，是非洲草原的标志性动物。',
                story_title: '斑马的条纹之谜',
                story_content: '斑马的条纹不仅美观，还有迷惑捕食者、调节体温等多种功能...',
                image_url: 'images/animals/zebra-1.jpg',
                fun_facts: '["每匹斑马的条纹都是独一无二的", "条纹可以驱赶苍蝇", "斑马是黑马有白色条纹"]',
                characteristics: '["黑白条纹", "马形身体", "直立鬃毛"]',
                behavior: '斑马是群居动物，常与其他食草动物一起活动'
            },
            {
                name: '河马',
                scientific_name: 'Hippopotamus amphibius',
                category: '大型半水生动物',
                habitat: '非洲河流和湖泊',
                diet: '水草、岸边植物',
                lifespan: '40-50年',
                conservation_status: '易危',
                description: '河马是仅次于大象的第二大陆地动物，大部分时间生活在水中。',
                story_title: '河马的水下生活',
                story_content: '河马虽然体型庞大，但在水中却异常灵活，是出色的游泳者...',
                image_url: 'images/animals/hippo-1.jpg',
                fun_facts: '["河马的皮肤会分泌天然防晒霜", "河马是非洲最危险的动物之一", "河马可以关闭耳朵和鼻孔潜水"]',
                characteristics: '["巨大体型", "厚皮肤", "大嘴巴", "短腿"]',
                behavior: '河马白天在水中休息，夜晚上岸觅食'
            },
            {
                name: '黑猩猩',
                scientific_name: 'Pan troglodytes',
                category: '灵长类动物',
                habitat: '非洲热带雨林',
                diet: '果实、树叶、昆虫',
                lifespan: '40-50年',
                conservation_status: '濒危',
                description: '黑猩猩是人类最近的近亲，拥有高度发达的社会行为。',
                story_title: '黑猩猩的智慧社会',
                story_content: '黑猩猩会使用工具、有复杂的社会结构，甚至有自己的文化...',
                image_url: 'images/animals/chimpanzee-1.jpg',
                fun_facts: '["黑猩猩会使用工具", "黑猩猩有独特的文化行为", "黑猩猩的DNA与人类相似度达98%"]',
                characteristics: '["黑色毛发", "强壮的手臂", "突出的眉骨"]',
                behavior: '黑猩猩生活在复杂的社会群体中，有严格的等级制度'
            },
            {
                name: '袋鼠',
                scientific_name: 'Macropus rufus',
                category: '有袋类动物',
                habitat: '澳大利亚草原',
                diet: '草类、嫩叶',
                lifespan: '8-12年',
                conservation_status: '无危',
                description: '袋鼠是澳大利亚的标志性动物，以其独特的跳跃方式移动。',
                story_title: '袋鼠的跳跃奇迹',
                story_content: '袋鼠的跳跃方式不仅高效，还能帮助它们在干旱环境中长距离移动...',
                image_url: 'images/animals/kangaroo-1.jpg',
                fun_facts: '["袋鼠不能倒退行走", "袋鼠可以跳3米高9米远", "小袋鼠叫乔伊"]',
                characteristics: '["强壮的后腿", "长尾巴", "育儿袋", "小前肢"]',
                behavior: '袋鼠是群居动物，通常由一只雄性和多只雌性组成群体'
            },
            {
                name: '考拉',
                scientific_name: 'Phascolarctos cinereus',
                category: '有袋类动物',
                habitat: '澳大利亚桉树林',
                diet: '桉树叶',
                lifespan: '12-15年',
                conservation_status: '易危',
                description: '考拉是澳大利亚的特有动物，以其可爱的外表和嗜睡而闻名。',
                story_title: '考拉的桉树生活',
                story_content: '考拉几乎一生都在桉树上度过，每天睡眠18-22个小时...',
                image_url: 'images/animals/koala-1.jpg',
                fun_facts: '["考拉每天睡20个小时", "考拉的指纹和人类相似", "考拉宝宝叫乔伊"]',
                characteristics: '["灰色毛发", "圆耳朵", "大鼻子", "锋利爪子"]',
                behavior: '考拉是独居动物，每只考拉都有自己的领地'
            },
            {
                name: '北极熊',
                scientific_name: 'Ursus maritimus',
                category: '大型食肉动物',
                habitat: '北极冰原',
                diet: '海豹、鱼类',
                lifespan: '15-18年',
                conservation_status: '易危',
                description: '北极熊是世界上最大的陆地食肉动物，适应极地环境。',
                story_title: '北极熊的冰上王国',
                story_content: '北极熊依靠海冰狩猎，气候变化对它们的生存构成严重威胁...',
                image_url: 'images/animals/polar-bear-1.jpg',
                fun_facts: '["北极熊的皮肤是黑色的", "北极熊可以游100公里不休息", "北极熊的毛发是透明的"]',
                characteristics: '["白色毛发", "厚脂肪层", "大爪子", "长脖子"]',
                behavior: '北极熊是独居动物，除了交配季节和母熊带幼崽期间'
            },
            {
                name: '企鹅',
                scientific_name: 'Aptenodytes forsteri',
                category: '海鸟',
                habitat: '南极冰原',
                diet: '鱼类、磷虾',
                lifespan: '15-20年',
                conservation_status: '近危',
                description: '企鹅是不会飞行的鸟类，以其可爱的步态和群体生活而著称。',
                story_title: '企鹅的南极生存',
                story_content: '帝企鹅在极寒环境中孵化后代，展现了惊人的生存智慧...',
                image_url: 'images/animals/penguin-1.jpg',
                fun_facts: '["帝企鹅是体型最大的企鹅", "企鹅可以潜水500米深", "企鹅的求婚仪式很浪漫"]',
                characteristics: '["黑白羽毛", "翅膀像鳍", "直立行走", "厚脂肪"]',
                behavior: '企鹅是高度社会化的动物，以大群体形式生活'
            },
            {
                name: '红熊猫',
                scientific_name: 'Ailurus fulgens',
                category: '小型食肉动物',
                habitat: '喜马拉雅山脉',
                diet: '竹子、果实、小鸟',
                lifespan: '8-12年',
                conservation_status: '濒危',
                description: '红熊猫又称小熊猫，是一种树栖哺乳动物，以其红褐色毛发和长尾而著称。',
                story_title: '红熊猫的树栖生活',
                story_content: '红熊猫大部分时间生活在树上，主要以竹子为食，是优秀的攀爬者...',
                image_url: 'images/animals/red-panda-1.jpg',
                fun_facts: '["红熊猫不是熊猫", "红熊猫的尾巴像浣熊", "红熊猫会发出哨声"]',
                characteristics: '["红褐色毛发", "长尾巴", "圆脸", "短腿"]',
                behavior: '红熊猫是独居动物，主要在黄昏和黎明时活动'
            }
        ];

        console.log('🐾 开始添加更多动物数据...');
        for (const animal of moreAnimals) {
            await connection.execute(`
                INSERT INTO animals (name, scientific_name, category, habitat, diet, lifespan,
                conservation_status, description, story_title, story_content, image_url, fun_facts, characteristics, behavior)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                animal.name, animal.scientific_name, animal.category, animal.habitat,
                animal.diet, animal.lifespan, animal.conservation_status, animal.description,
                animal.story_title, animal.story_content, animal.image_url, animal.fun_facts, animal.characteristics, animal.behavior
            ]);
        }
        console.log(`✅ 成功添加 ${moreAnimals.length} 条动物数据`);

        // 添加更多票价数据
        const morePrices = [
            {
                ticket_type: '家庭套票A（2成人+1儿童）',
                price: 110.00,
                description: '适用于2名成人和1名儿童的家庭组合',
                peak_season_price: 130.00,
                off_season_price: 90.00
            },
            {
                ticket_type: '家庭套票B（2成人+2儿童）',
                price: 130.00,
                description: '适用于2名成人和2名儿童的家庭组合',
                peak_season_price: 150.00,
                off_season_price: 110.00
            },
            {
                ticket_type: '团体票（10人以上）',
                price: 40.00,
                description: '10人及以上团体可享受优惠价',
                peak_season_price: 50.00,
                off_season_price: 35.00
            },
            {
                ticket_type: '年卡（成人）',
                price: 300.00,
                description: '一年内无限次入园，节假日通用',
                peak_season_price: 300.00,
                off_season_price: 300.00
            },
            {
                ticket_type: '年卡（儿童）',
                price: 150.00,
                description: '一年内无限次入园，适用于儿童',
                peak_season_price: 150.00,
                off_season_price: 150.00
            },
            {
                ticket_type: '夜场票',
                price: 35.00,
                description: '适用于16:00-19:00夜场时段',
                peak_season_price: 40.00,
                off_season_price: 30.00
            }
        ];

        console.log('💰 开始添加更多票价数据...');
        for (const price of morePrices) {
            await connection.execute(`
                INSERT INTO ticket_prices (ticket_type, price, description, peak_season_price, off_season_price)
                VALUES (?, ?, ?, ?, ?)
            `, [
                price.ticket_type, price.price, price.description,
                price.peak_season_price, price.off_season_price
            ]);
        }
        console.log(`✅ 成功添加 ${morePrices.length} 条票价数据`);

        // 添加更多订单数据
        const moreOrders = [
            {
                user_id: 1,
                order_number: 'ZOO20251124003',
                ticket_type: '家庭套票A（2成人+1儿童）',
                quantity: 1,
                total_price: 110.00,
                visit_date: '2025-12-20',
                visitor_info: JSON.stringify([
                    { name: '赵六', idNumber: '110101198001011234' },
                    { name: '钱七', idNumber: '110101198202022345' },
                    { name: '孙八', idNumber: '110101201003033456' }
                ]),
                status: 'paid',
                payment_method: '支付宝'
            },
            {
                user_id: 1,
                order_number: 'ZOO20251124004',
                ticket_type: '团体票（10人以上）',
                quantity: 15,
                total_price: 600.00,
                visit_date: '2025-12-25',
                visitor_info: JSON.stringify([
                    { name: '周九', idNumber: '110101197501011234', groupLeader: true }
                ]),
                status: 'pending',
                payment_method: '银行转账'
            },
            {
                user_id: 1,
                order_number: 'ZOO20251124005',
                ticket_type: '年卡（成人）',
                quantity: 2,
                total_price: 600.00,
                visit_date: '2025-12-01',
                visitor_info: JSON.stringify([
                    { name: '吴十', idNumber: '110101199501011234' },
                    { name: '郑十一', idNumber: '110101199602022345' }
                ]),
                status: 'paid',
                payment_method: '微信支付'
            },
            {
                user_id: 1,
                order_number: 'ZOO20251124006',
                ticket_type: '夜场票',
                quantity: 4,
                total_price: 140.00,
                visit_date: '2025-12-31',
                visitor_info: JSON.stringify([
                    { name: '王十二', idNumber: '110101198801011234' },
                    { name: '李十三', idNumber: '110101198902022345' },
                    { name: '张十四', idNumber: '110101199003033456' },
                    { name: '刘十五', idNumber: '110101199104044567' }
                ]),
                status: 'completed',
                payment_method: '现金'
            }
        ];

        console.log('📋 开始添加更多订单数据...');
        for (const order of moreOrders) {
            await connection.execute(`
                INSERT INTO orders (user_id, order_number, ticket_type, quantity, total_price,
                visit_date, visitor_info, status, payment_method, payment_time)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `, [
                order.user_id, order.order_number, order.ticket_type, order.quantity,
                order.total_price, order.visit_date, order.visitor_info, order.status, order.payment_method
            ]);
        }
        console.log(`✅ 成功添加 ${moreOrders.length} 条订单数据`);

        // 添加更多收藏数据
        const moreFavorites = [
            { user_id: 1, animal_id: 3 }, // 东北虎
            { user_id: 1, animal_id: 4 }, // 长颈鹿
            { user_id: 1, animal_id: 5 }, // 大象
            { user_id: 1, animal_id: 6 }, // 狮子
            { user_id: 1, animal_id: 7 }, // 斑马
            { user_id: 1, animal_id: 8 }  // 河马
        ];

        console.log('❤️ 开始添加更多收藏数据...');
        for (const favorite of moreFavorites) {
            await connection.execute(`
                INSERT INTO favorites (user_id, animal_id) VALUES (?, ?)
            `, [favorite.user_id, favorite.animal_id]);
        }
        console.log(`✅ 成功添加 ${moreFavorites.length} 条收藏数据`);

        // 添加科普文章数据
        const scienceArticles = [
            {
                title: '动物保护的重要性',
                content: '动物保护是维护生物多样性和生态平衡的重要工作。随着人类活动的不断扩张，许多动物的生存环境受到威胁。保护动物不仅是为了它们自身，也是为了维护整个地球生态系统的稳定。每个物种都在生态系统中扮演着重要角色，一旦某个物种灭绝，可能会引发连锁反应，影响整个生态系统。',
                category: '保护知识',
                author: '动物保护专家',
                tags: '保护,生态,环境,多样性',
                cover_image: 'images/science/conservation-1.jpg'
            },
            {
                title: '如何正确观赏动物园动物',
                content: '在动物园观赏动物时，我们应该保持适当的距离，不要投喂食物，不要拍打玻璃或围栏。要尊重动物的生活习性，保持安静，不要大声喧哗。同时，要认真阅读动物介绍牌，了解动物的生活习性和保护状况，增强保护意识。',
                category: '游园指南',
                author: '动物园教育员',
                tags: '游园,礼仪,观赏,教育',
                cover_image: 'images/science/visiting-1.jpg'
            },
            {
                title: '濒危动物的现状与保护',
                content: '目前全球有数千种动物面临灭绝的威胁。造成动物濒危的主要原因是栖息地破坏、非法捕猎、环境污染和气候变化。保护濒危动物需要政府、组织和个人的共同努力。我们可以通过支持保护组织、减少环境污染、拒绝购买野生动物制品等方式参与保护。',
                category: '科普知识',
                author: '野生动物研究员',
                tags: '濒危,保护,现状,威胁',
                cover_image: 'images/science/endangered-1.jpg'
            }
        ];

        console.log('📚 开始添加科普文章数据...');
        for (const article of scienceArticles) {
            await connection.execute(`
                INSERT INTO science_articles (title, content, category, author, tags, cover_image, read_count)
                VALUES (?, ?, ?, ?, ?, ?, 0)
            `, [
                article.title, article.content, article.category, article.author,
                article.tags, article.cover_image
            ]);
        }
        console.log(`✅ 成功添加 ${scienceArticles.length} 篇科普文章`);

        console.log('\n🎉 所有额外数据添加完成！');
        console.log('📊 数据汇总:');
        console.log(`  - 动物总数: ${3 + moreAnimals.length} 种`);
        console.log(`  - 票价类型: ${4 + morePrices.length} 种`);
        console.log(`  - 订单数量: ${2 + moreOrders.length} 个`);
        console.log(`  - 收藏记录: ${2 + moreFavorites.length} 条`);
        console.log(`  - 科普文章: ${scienceArticles.length} 篇`);

    } catch (error) {
        console.error('❌ 添加更多数据失败:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// 运行添加更多数据
addMoreData();