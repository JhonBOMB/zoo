const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// 数据库配置
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
};

async function initDatabase() {
    let connection;

    try {
        // 连接MySQL服务器（不指定数据库）
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ 连接到MySQL服务器');

        // 创建数据库
        const dbName = process.env.DB_NAME || 'beijing_zoo';
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        console.log(`✅ 数据库 '${dbName}' 创建成功`);

        // 关闭当前连接，重新连接到新数据库
        await connection.end();

        // 重新连接到新创建的数据库
        connection = await mysql.createConnection({
            ...dbConfig,
            database: dbName
        });
        console.log(`✅ 已连接到数据库 '${dbName}'`);

        // 创建表结构
        console.log('📝 开始创建数据表...');

        // 用户表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                avatar VARCHAR(255),
                is_admin BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ users 表创建成功');

        // 动物表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS animals (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(100) NOT NULL,
                scientific_name VARCHAR(200),
                category VARCHAR(50) NOT NULL,
                habitat VARCHAR(100),
                diet VARCHAR(100),
                lifespan VARCHAR(50),
                conservation_status VARCHAR(20),
                description TEXT,
                story_title VARCHAR(200),
                story_content TEXT,
                image_url VARCHAR(255),
                additional_images TEXT,
                fun_facts TEXT,
                characteristics TEXT,
                behavior TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ animals 表创建成功');

        // 票价表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS ticket_prices (
                id INT PRIMARY KEY AUTO_INCREMENT,
                ticket_type VARCHAR(50) NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                description TEXT,
                peak_season_price DECIMAL(10,2),
                off_season_price DECIMAL(10,2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ ticket_prices 表创建成功');

        // 订单表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                order_number VARCHAR(50) UNIQUE NOT NULL,
                ticket_type VARCHAR(50) NOT NULL,
                quantity INT NOT NULL,
                total_price DECIMAL(10,2) NOT NULL,
                visit_date DATE NOT NULL,
                visitor_info TEXT NOT NULL,
                status ENUM('pending', 'paid', 'cancelled', 'completed') DEFAULT 'pending',
                payment_method VARCHAR(50),
                payment_time TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ orders 表创建成功');

        // 收藏表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS favorites (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                animal_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_animal (user_id, animal_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ favorites 表创建成功');

        // 科普文章表
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS science_articles (
                id INT PRIMARY KEY AUTO_INCREMENT,
                title VARCHAR(200) NOT NULL,
                content TEXT NOT NULL,
                category VARCHAR(50) NOT NULL,
                author VARCHAR(100),
                read_count INT DEFAULT 0,
                tags VARCHAR(500),
                cover_image VARCHAR(255),
                is_published BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ science_articles 表创建成功');

        // 插入初始数据
        console.log('📊 开始插入初始数据...');

        // 插入管理员用户
        const bcrypt = require('bcryptjs');
        const adminPassword = bcrypt.hashSync('admin123', 10);
        await connection.execute(`
            INSERT INTO users (username, email, password_hash, is_admin)
            VALUES (?, ?, ?, TRUE)
            ON DUPLICATE KEY UPDATE email=email
        `, ['admin', 'admin@beijingzoo.com', adminPassword]);
        console.log('✅ 管理员用户创建成功 (用户名: admin, 密码: admin123)');

        // 读取并插入动物数据
        try {
            const animalsData = JSON.parse(await fs.readFile(path.join(__dirname, '../data/animals.json'), 'utf8'));

            for (const animal of animalsData) {
                await connection.execute(`
                    INSERT INTO animals (
                        name, scientific_name, category, habitat, diet, lifespan,
                        conservation_status, description, story_title, story_content,
                        image_url, additional_images, fun_facts, characteristics, behavior
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE name=name
                `, [
                    animal.name,
                    animal.scientificName,
                    animal.category,
                    animal.habitat,
                    animal.diet,
                    animal.lifespan,
                    animal.conservationStatus,
                    animal.description,
                    animal.story?.title,
                    animal.story?.content,
                    animal.image,
                    animal.additionalImages ? JSON.stringify(animal.additionalImages) : null,
                    animal.funFacts ? JSON.stringify(animal.funFacts) : null,
                    animal.characteristics ? JSON.stringify(animal.characteristics) : null,
                    animal.behavior ? JSON.stringify(animal.behavior) : null
                ]);
            }
            console.log(`✅ 成功插入 ${animalsData.length} 条动物数据`);
        } catch (error) {
            console.log('⚠️ 动物数据插入失败，可能是文件不存在:', error.message);
        }

        // 读取并插入票价数据
        try {
            const pricesData = JSON.parse(await fs.readFile(path.join(__dirname, '../data/prices.json'), 'utf8'));

            for (const price of pricesData) {
                await connection.execute(`
                    INSERT INTO ticket_prices (ticket_type, price, description)
                    VALUES (?, ?, ?)
                    ON DUPLICATE KEY UPDATE ticket_type=ticket_type
                `, [price.type, price.price, price.description]);
            }
            console.log(`✅ 成功插入 ${pricesData.length} 条票价数据`);
        } catch (error) {
            console.log('⚠️ 票价数据插入失败，可能是文件不存在:', error.message);
        }

        console.log('🎉 数据库初始化完成！');
        console.log('📋 数据库结构:');
        console.log('  - users: 用户表');
        console.log('  - animals: 动物表');
        console.log('  - ticket_prices: 票价表');
        console.log('  - orders: 订单表');
        console.log('  - favorites: 收藏表');
        console.log('  - science_articles: 科普文章表');

    } catch (error) {
        console.error('❌ 数据库初始化失败:', error.message);
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('\n💡 访问被拒绝的常见原因:');
            console.error('  - MySQL用户名或密码不正确 (请检查 .env 中的 DB_USER/DB_PASSWORD)');
            console.error('  - 当前账号没有本地访问权限 (执行 GRANT 语句后再试)');
            console.error('  - 未复制 env.example 创建 .env 文件');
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
initDatabase();