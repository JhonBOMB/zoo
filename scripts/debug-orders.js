// 调试脚本 - 检查订单数据
console.log('=== 订单数据调试 ===');

// 检查localStorage中的订单数据
const orders = localStorage.getItem('userOrders');
console.log('localStorage中的订单数据:', orders);

if (orders) {
    try {
        const parsedOrders = JSON.parse(orders);
        console.log('解析后的订单数据:', parsedOrders);
        console.log('订单数量:', parsedOrders.length);

        if (parsedOrders.length > 0) {
            console.log('第一个订单示例:', parsedOrders[0]);
        }
    } catch (e) {
        console.error('解析订单数据失败:', e);
    }
} else {
    console.log('localStorage中没有订单数据');
}

// 检查用户登录状态
console.log('userId:', localStorage.getItem('userId'));
console.log('authToken:', localStorage.getItem('authToken'));
console.log('currentUser:', localStorage.getItem('currentUser'));
