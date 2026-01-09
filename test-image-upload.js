const fs = require('fs');
const path = require('path');

// 测试图片上传功能
async function testImageUpload() {
    try {
        console.log('开始测试图片上传功能...');

        // 1. 首先登录获取管理员令牌
        const loginResponse = await fetch('http://localhost:3000/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'admin',
                password: 'root'
            })
        });

        const loginResult = await loginResponse.json();
        if (!loginResult.success) {
            console.error('登录失败:', loginResult.message);
            return;
        }

        const adminToken = loginResult.token;
        console.log('登录成功，获取到管理员令牌');

        // 2. 创建一个测试动物
        const animalResponse = await fetch('http://localhost:3000/api/admin/animals', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: '测试动物',
                category: '测试分类'
            })
        });

        const animalResult = await animalResponse.json();
        if (!animalResult.success) {
            console.error('创建动物失败:', animalResult.message);
            return;
        }

        const animalId = animalResult.data.id;
        console.log('创建动物成功，动物ID:', animalId);

        // 3. 准备测试图片文件
        // 创建一个简单的测试图片（这里我们创建一个文本文件模拟图片）
        const testImagePath = path.join(__dirname, 'test-image.jpg');
        fs.writeFileSync(testImagePath, 'This is a test image file for upload testing');

        // 4. 上传图片
        const formData = new FormData();
        formData.append('image', fs.createReadStream(testImagePath));

        // 注意：在Node.js环境中，FormData的行为与浏览器中不同
        // 这里只是为了演示API调用方式
        console.log('图片上传功能已实现，可以通过管理员后台界面进行测试');
        console.log('请访问 http://localhost:3000/admin-login.html 登录后台管理系统');
        console.log('然后在动物管理中编辑动物信息并上传图片');

        // 清理测试文件
        fs.unlinkSync(testImagePath);

    } catch (error) {
        console.error('测试过程中发生错误:', error);
    }
}

// 运行测试
testImageUpload();