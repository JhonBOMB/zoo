// 简化的购票模块脚本
const TicketModule = {
    ticketPrices: [],
    selectedTickets: {},

    // 初始化
    async init() {
        await this.loadTicketData();
        this.bindEvents();
    },

    // 加载票价数据
    async loadTicketData() {
        try {
            const response = await fetch('/api/prices');
            const result = await response.json();

            if (result.success) {
                this.ticketPrices = result.data.map(price => ({
                    id: price.id,
                    name: price.ticket_type,
                    price: parseFloat(price.price),
                    description: price.description || '',
                    category: price.category || '基础票'
                }));

                this.renderTicketCards();
                this.renderSpecialRules();
            }
        } catch (error) {
            console.error('加载票价失败:', error);
            this.showError('加载票价失败，请刷新重试');
        }
    },

    // 渲染票卡
    renderTicketCards() {
        const container = document.getElementById('ticketCards');
        if (!container) return;

        if (this.ticketPrices.length === 0) {
            container.innerHTML = '<p class="col-span-3 text-center text-gray-500">暂无票种信息</p>';
            return;
        }

        container.innerHTML = this.ticketPrices.map(ticket => `
            <div class="ticket-card ${this.selectedTickets[ticket.id] ? 'selected' : ''} 
                bg-white rounded-2xl shadow-lg p-6 cursor-pointer border-4 border-transparent hover:border-green-300"
                onclick="TicketModule.selectTicket('${ticket.id}')">
                
                <!-- 票种图标 -->
                <div class="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path>
                    </svg>
                </div>

                <!-- 票种名称 -->
                <h3 class="text-xl font-bold text-center mb-2 text-gray-800">${ticket.name}</h3>
                
                <!-- 票种描述 -->
                <p class="text-sm text-gray-600 text-center mb-4 h-12 line-clamp-2">${ticket.description}</p>

                <!-- 价格 -->
                <div class="text-center mb-4">
                    <span class="text-4xl font-bold" style="color: #B22222;">¥${ticket.price.toFixed(2)}</span>
                </div>

                <!-- 数量选择器 -->
                <div class="flex items-center justify-center gap-4">
                    <button onclick="event.stopPropagation(); TicketModule.decreaseQuantity('${ticket.id}')"
                        class="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-lg disabled:opacity-50"
                        ${!this.selectedTickets[ticket.id] ? 'disabled' : ''}>
                        −
                    </button>
                    <span class="text-2xl font-bold w-12 text-center" id="qty-${ticket.id}">
                        ${this.selectedTickets[ticket.id]?.quantity || 0}
                    </span>
                    <button onclick="event.stopPropagation(); TicketModule.increaseQuantity('${ticket.id}')"
                        class="w-10 h-10 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold text-lg">
                        +
                    </button>
                </div>

                <!-- 选中标记 -->
                ${this.selectedTickets[ticket.id] ? `
                    <div class="absolute top-2 right-2 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                ` : ''}
            </div>
        `).join('');
    },

    // 选择票种
    selectTicket(ticketId) {
        const ticket = this.ticketPrices.find(t => t.id == ticketId);
        if (!ticket) return;

        if (!this.selectedTickets[ticketId]) {
            this.selectedTickets[ticketId] = {
                ...ticket,
                quantity: 1
            };
        }

        this.updateUI();
    },

    // 增加数量
    increaseQuantity(ticketId) {
        if (!this.selectedTickets[ticketId]) {
            this.selectTicket(ticketId);
        } else {
            this.selectedTickets[ticketId].quantity = Math.min(5, this.selectedTickets[ticketId].quantity + 1);
        }
        this.updateUI();
    },

    // 减少数量
    decreaseQuantity(ticketId) {
        if (this.selectedTickets[ticketId]) {
            if (this.selectedTickets[ticketId].quantity > 1) {
                this.selectedTickets[ticketId].quantity--;
            } else {
                delete this.selectedTickets[ticketId];
            }
            this.updateUI();
        }
    },

    // 更新UI
    updateUI() {
        this.renderTicketCards();
        this.updateOrderSummary();
        this.updateSubmitButton();
    },

    // 更新订单摘要
    updateOrderSummary() {
        const summaryContainer = document.getElementById('orderSummary');
        const totalPriceElement = document.getElementById('totalPrice');

        if (!summaryContainer || !totalPriceElement) return;

        const tickets = Object.values(this.selectedTickets);

        if (tickets.length === 0) {
            summaryContainer.innerHTML = '<p class="text-gray-500 text-center py-4">请选择票种</p>';
            totalPriceElement.textContent = '0.00';
            return;
        }

        let totalPrice = 0;
        const summaryHtml = tickets.map(ticket => {
            const subtotal = ticket.price * ticket.quantity;
            totalPrice += subtotal;

            return `
                <div class="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                        <span class="font-medium text-gray-800">${ticket.name}</span>
                        <span class="text-gray-500 text-sm ml-2">× ${ticket.quantity}</span>
                    </div>
                    <span class="font-bold text-gray-800">¥${subtotal.toFixed(2)}</span>
                </div>
            `;
        }).join('');

        summaryContainer.innerHTML = summaryHtml;
        totalPriceElement.textContent = totalPrice.toFixed(2);
    },

    // 更新提交按钮
    updateSubmitButton() {
        const submitBtn = document.getElementById('submitOrder');
        if (!submitBtn) return;

        const hasTickets = Object.keys(this.selectedTickets).length > 0;
        submitBtn.disabled = !hasTickets;
    },

    // 绑定事件
    bindEvents() {
        const submitBtn = document.getElementById('submitOrder');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitOrder());
        }
    },

    // 提交订单
    submitOrder() {
        const tickets = Object.values(this.selectedTickets);
        if (tickets.length === 0) {
            this.showError('请先选择票种');
            return;
        }

        const totalPrice = tickets.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);
        const orderNumber = this.generateOrderNumber();

        // 显示确认对话框
        this.showConfirmModal(orderNumber, totalPrice);
    },

    // 显示确认模态框
    showConfirmModal(orderNumber, totalPrice) {
        const tickets = Object.values(this.selectedTickets);

        const modal = document.createElement('div');
        modal.id = 'confirmModal';
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform animate-bounce-in">
                <div class="text-center mb-6">
                    <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <h3 class="text-2xl font-bold text-gray-800 mb-2">确认购票</h3>
                    <p class="text-gray-600">请确认您的订单信息</p>
                </div>

                <div class="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
                    <div class="flex justify-between">
                        <span class="text-gray-600">订单号</span>
                        <span class="font-mono font-medium">${orderNumber}</span>
                    </div>
                    ${tickets.map(ticket => `
                        <div class="flex justify-between">
                            <span class="text-gray-600">${ticket.name} × ${ticket.quantity}</span>
                            <span class="font-medium">¥${(ticket.price * ticket.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                    <div class="flex justify-between pt-3 border-t-2 border-gray-200">
                        <span class="font-bold text-gray-800">总计</span>
                        <span class="text-2xl font-bold" style="color: #B22222;">¥${totalPrice.toFixed(2)}</span>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <button onclick="TicketModule.closeModal()" 
                        class="py-3 px-6 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium transition-colors">
                        取消
                    </button>
                    <button onclick="TicketModule.confirmPayment('${orderNumber}', ${totalPrice})"
                        class="py-3 px-6 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-bold shadow-lg transition-all">
                        确认支付
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
    },

    // 确认支付
    confirmPayment(orderNumber, totalPrice) {
        this.closeModal();

        // 保存订单到localStorage
        const order = {
            id: orderNumber,
            orderNumber,
            tickets: Object.values(this.selectedTickets),
            totalPrice,
            visitDate: new Date().toLocaleDateString('zh-CN'),
            createdAt: new Date().toISOString(),
            status: 'paid'
        };

        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        orders.push(order);
        localStorage.setItem('userOrders', JSON.stringify(orders));

        // 显示成功消息with跳转选项
        this.showSuccessWithAction(orderNumber);

        // 重置选择
        this.selectedTickets = {};
        this.updateUI();
    },

    // 显示成功消息并提供跳转选项
    showSuccessWithAction(orderNumber) {
        const modal = document.createElement('div');
        modal.id = 'successModal';
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform">
                <div class="text-center mb-6">
                    <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                        <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <h3 class="text-3xl font-bold text-gray-800 mb-2">🎉 购票成功！</h3>
                    <p class="text-gray-600 mb-4">您的门票已生成</p>
                    <div class="bg-gray-50 rounded-xl p-4 mb-4">
                        <p class="text-sm text-gray-600 mb-1">订单号</p>
                        <p class="text-lg font-mono font-bold text-gray-800">${orderNumber}</p>
                    </div>
                    <p class="text-sm text-gray-500">请凭订单号和身份证入园参观</p>
                </div>

                <div class="space-y-3">
                    <button onclick="window.location.href='profile.html?tab=orders'" 
                        class="w-full py-3 px-6 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                        </svg>
                        查看我的订单
                    </button>
                    <button onclick="TicketModule.closeSuccessModal(); TicketModule.reloadPage();" 
                        class="w-full py-3 px-6 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium transition-colors">
                        继续购票
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
    },

    // 关闭成功模态框
    closeSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.remove();
            document.body.style.overflow = 'auto';
        }
    },

    // 重新加载页面
    reloadPage() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // 关闭模态框
    closeModal() {
        const modal = document.getElementById('confirmModal');
        if (modal) {
            modal.remove();
            document.body.style.overflow = 'auto';
        }
    },

    // 生成订单号
    generateOrderNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `DZ${year}${month}${day}${random}`;
    },

    // 渲染购票须知
    renderSpecialRules() {
        const container = document.getElementById('specialRules');
        if (!container) return;

        const rules = [
            '6周岁（含）以下或身高1.2米（含）以下儿童免费入园',
            '65周岁（含）以上老人凭有效证件免费入园',
            '学生凭学生证享受优惠票价',
            '所有游客需提前预约，不接受现场购票',
            '入园时需出示预约二维码和有效身份证件',
            '如需退票，请提前1天申请，退款将在3-5个工作日内到账',
            '联票包含海洋馆，需在同一天使用',
            '周一闭馆（法定节假日除外）'
        ];

        container.innerHTML = rules.map(rule => `
            <div class="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-yellow-100 hover:border-yellow-300 transition-all">
                <div class="flex items-start gap-3">
                    <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                    <p class="text-sm text-gray-700 leading-relaxed">${rule}</p>
                </div>
            </div>
        `).join('');
    },

    // 显示成功消息
    showSuccess(message) {
        this.showMessage(message, 'success');
    },

    // 显示错误消息
    showError(message) {
        this.showMessage(message, 'error');
    },

    // 显示消息
    showMessage(message, type = 'info') {
        const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';

        const toast = document.createElement('div');
        toast.className = `fixed top-20 left-1/2 transform -translate-x-1/2 ${bgColor} text-white px-6 py-4 rounded-xl shadow-2xl z-50 max-w-md text-center`;
        toast.innerHTML = message;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.5s';
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    TicketModule.init();
});