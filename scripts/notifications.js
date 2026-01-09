// 通知模块前端脚本（优化版）
const NotificationModule = {
    currentPage: 1,
    limit: 10,
    currentType: '',
    allNotifications: [],

    // 初始化
    async init() {
        await this.loadNotifications();
        this.bindEvents();
        await this.loadStats();
    },

    // 加载统计数据
    async loadStats() {
        try {
            const response = await fetch('/api/notifications');
            const result = await response.json();

            if (result.success) {
                const notifications = result.data;
                this.allNotifications = notifications;

                // 总数
                document.getElementById('totalCount').textContent = result.pagination.total;

                // 紧急通知数
                const urgentCount = notifications.filter(n => n.priority === 'urgent').length;
                document.getElementById('urgentCount').textContent = urgentCount;

                // 活动通知数
                const eventCount = notifications.filter(n => n.type === 'event').length;
                document.getElementById('eventCount').textContent = eventCount;

                // 今日发布
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const todayCount = notifications.filter(n => {
                    const publishDate = new Date(n.publish_time);
                    publishDate.setHours(0, 0, 0, 0);
                    return publishDate.getTime() === today.getTime();
                }).length;
                document.getElementById('todayCount').textContent = todayCount;
            }
        } catch (error) {
            console.error('加载统计数据失败:', error);
        }
    },

    // 绑定事件
    bindEvents() {
        // 类型筛选
        const typeFilters = document.querySelectorAll('.notification-type-filter');
        typeFilters.forEach(filter => {
            filter.addEventListener('click', (e) => {
                e.preventDefault();

                // 移除其他active类
                typeFilters.forEach(f => {
                    f.classList.remove('active', 'bg-green-700', 'text-white');
                    f.classList.add('bg-white', 'text-gray-700');
                });

                // 添加active类
                e.target.classList.add('active', 'bg-green-700', 'text-white');
                e.target.classList.remove('bg-white', 'text-gray-700');

                this.currentType = e.target.dataset.type || '';
                this.currentPage = 1;
                this.loadNotifications();
            });
        });

        // 分页
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('page-link')) {
                e.preventDefault();
                const page = parseInt(e.target.dataset.page);
                if (page) {
                    this.currentPage = page;
                    this.loadNotifications();
                    // 滚动到顶部
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                }
            }
        });
    },

    // 加载通知列表
    async loadNotifications() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.limit
            });

            if (this.currentType) {
                params.append('type', this.currentType);
            }

            const response = await fetch(`/api/notifications?${params}`);
            const result = await response.json();

            if (result.success) {
                this.renderNotifications(result.data);
                this.renderPagination(result.pagination);
            } else {
                this.showError('加载通知失败');
            }
        } catch (error) {
            console.error('加载通知失败:', error);
            this.showError('网络错误，请稍后重试');
        }
    },

    // 渲染通知列表（优化版）
    renderNotifications(notifications) {
        const container = document.getElementById('notificationList');

        if (notifications.length === 0) {
            container.innerHTML = `
                <div class="text-center py-20">
                    <svg class="w-24 h-24 mx-auto mb-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                    </svg>
                    <p class="text-gray-500 text-lg font-medium">暂无通知</p>
                    <p class="text-gray-400 text-sm mt-2">请稍后再来查看</p>
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map((notif, index) => `
            <div class="notification-card bg-white rounded-2xl shadow-md hover:shadow-2xl p-6 border-l-4 ${this.getBorderColor(notif.priority)} fade-in-up" style="animation-delay: ${index * 0.05}s;">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <!-- 顶部元数据 -->
                        <div class="flex items-center gap-3 mb-3">
                            ${this.getTypeIcon(notif.type)}
                            ${this.getPriorityBadge(notif.priority)}
                            <span class="text-xs text-gray-500">
                                <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                ${this.formatDate(notif.publish_time)}
                            </span>
                        </div>

                        <!-- 标题 -->
                        <h3 class="text-xl font-bold text-gray-800 mb-3 hover:text-green-700 transition-colors cursor-pointer">
                            ${this.escapeHtml(notif.title)}
                        </h3>

                        <!-- 内容 -->
                        <p class="text-gray-600 leading-relaxed mb-4">
                            ${this.escapeHtml(notif.content)}
                        </p>

                        <!-- 底部信息 -->
                        <div class="flex items-center gap-4 text-sm">
                            ${notif.expire_time ? `
                                <span class="flex items-center text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                    有效期至 ${this.formatDate(notif.expire_time)}
                                </span>
                            ` : '<span class="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full">长期有效</span>'}
                        </div>
                    </div>

                    <!-- 右侧装饰图标 -->
                    <div class="ml-4 flex-shrink-0">
                        ${this.getDecorativeIcon(notif.type)}
                    </div>
                </div>
            </div>
        `).join('');
    },

    // 渲染分页
    renderPagination(pagination) {
        const container = document.getElementById('pagination');

        if (pagination.totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        let html = '<div class="flex justify-center items-center gap-2">';

        // 上一页
        if (pagination.page > 1) {
            html += `<a href="#" class="page-link px-4 py-2 bg-white border-2 border-gray-200 rounded-lg hover:border-green-600 hover:text-green-600 transition-all font-medium shadow-sm hover:shadow-md" data-page="${pagination.page - 1}">
                <svg class="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                </svg>
                上一页
            </a>`;
        }

        // 页码
        for (let i = 1; i <= pagination.totalPages; i++) {
            if (i === pagination.page) {
                html += `<span class="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-bold shadow-lg">${i}</span>`;
            } else if (Math.abs(i - pagination.page) <= 2 || i === 1 || i === pagination.totalPages) {
                html += `<a href="#" class="page-link px-4 py-2 bg-white border-2 border-gray-200 rounded-lg hover:border-green-600 hover:text-green-600 transition-all font-medium shadow-sm hover:shadow-md" data-page="${i}">${i}</a>`;
            } else if (Math.abs(i - pagination.page) === 3) {
                html += `<span class="px-2 text-gray-400">...</span>`;
            }
        }

        // 下一页
        if (pagination.page < pagination.totalPages) {
            html += `<a href="#" class="page-link px-4 py-2 bg-white border-2 border-gray-200 rounded-lg hover:border-green-600 hover:text-green-600 transition-all font-medium shadow-sm hover:shadow-md" data-page="${pagination.page + 1}">
                下一页
                <svg class="w-5 h-5 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
            </a>`;
        }

        html += '</div>';
        container.innerHTML = html;
    },

    // 获取边框颜色
    getBorderColor(priority) {
        const colors = {
            urgent: 'border-red-500',
            high: 'border-orange-500',
            normal: 'border-blue-500',
            low: 'border-gray-400'
        };
        return colors[priority] || colors.normal;
    },

    // 获取类型图标
    getTypeIcon(type) {
        const icons = {
            weather: '<span class="flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">🌧️ 天气</span>',
            event: '<span class="flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">🎉 活动</span>',
            emergency: '<span class="flex items-center px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">⚠️ 紧急</span>',
            promotion: '<span class="flex items-center px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">💰 促销</span>',
            general: '<span class="flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">📢 通知</span>'
        };
        return icons[type] || icons.general;
    },

    // 获取优先级徽章
    getPriorityBadge(priority) {
        const badges = {
            urgent: '<span class="urgent-badge flex items-center px-3 py-1 bg-red-600 text-white rounded-full text-sm font-bold shadow-lg">⚡ 紧急</span>',
            high: '<span class="flex items-center px-3 py-1 bg-orange-600 text-white rounded-full text-sm font-bold">🔥 重要</span>',
            normal: '',
            low: ''
        };
        return badges[priority] || '';
    },

    // 获取装饰图标
    getDecorativeIcon(type) {
        const icons = {
            weather: '<div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-3xl">🌤️</div>',
            event: '<div class="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center text-3xl">🎊</div>',
            emergency: '<div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-3xl animate-pulse">🚨</div>',
            promotion: '<div class="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center text-3xl">🎁</div>',
            general: '<div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-3xl">📋</div>'
        };
        return icons[type] || icons.general;
    },

    // 格式化日期
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            if (hours === 0) {
                const minutes = Math.floor(diff / (1000 * 60));
                return minutes === 0 ? '刚刚' : `${minutes}分钟前`;
            }
            return `${hours}小时前`;
        } else if (days === 1) {
            return '昨天';
        } else if (days < 7) {
            return `${days}天前`;
        }

        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    },

    // HTML转义
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // 显示错误
    showError(message) {
        const container = document.getElementById('notificationList');
        container.innerHTML = `
            <div class="text-center py-20">
                <svg class="w-24 h-24 mx-auto mb-6 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <p class="text-red-500 text-lg font-medium">${message}</p>
                <button onclick="location.reload()" class="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    重新加载
                </button>
            </div>
        `;
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    NotificationModule.init();
});
