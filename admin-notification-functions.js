/* 请将以下代码添加到admin-dashboard.html的JavaScript部分（在loadDashboardData函数和其他函数之后） */

// ========== 通知管理功能 ==========

// 加载通知列表
async function loadNotifications() {
    try {
        const response = await fetch('/api/notifications');
        const result = await response.json();
        if (result.success) {
            displayNotifications(result.data);
        }
    } catch (error) {
        console.error('加载通知数据失败:', error);
        const container = document.getElementById('notificationsList');
        if (container) {
            container.innerHTML = '<div class="text-center text-gray-500 py-8">加载通知失败</div>';
        }
    }
}

// 显示通知列表
function displayNotifications(notifications) {
    const container = document.getElementById('notificationsList');
    if (!container) return;

    if (notifications.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-8">暂无通知数据</div>';
        return;
    }

    const priorityColors = {
        urgent: 'bg-red-100 text-red-800 border-red-200',
        high: 'bg-orange-100 text-orange-800 border-orange-200',
        normal: 'bg-blue-100 text-blue-800 border-blue-200',
        low: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    const typeColors = {
        weather: 'border-l-4 border-l-blue-500 bg-blue-50',
        event: 'border-l-4 border-l-purple-500 bg-purple-50',
        emergency: 'border-l-4 border-l-red-500 bg-red-50',
        promotion: 'border-l-4 border-l-yellow-500 bg-yellow-50',
        general: 'border-l-4 border-l-gray-500 bg-gray-50'
    };

    container.innerHTML = notifications.map(notif => `
                <div class="border-2 rounded-xl p-5 hover:shadow-xl transition-all duration-300 ${typeColors[notif.type] || 'bg-white'}">
                    <div class="flex justify-between items-start">
                        <div class="flex-1">
                            <div class="flex items-center space-x-3 mb-3">
                                <h4 class="font-bold text-xl gradient-text">${notif.title}</h4>
                                <span class="px-3 py-1 text-xs font-medium rounded-full border-2 ${priorityColors[notif.priority] || 'bg-gray-100'}">${getPriorityText(notif.priority)}</span>
                                <span class="px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border border-purple-200">${getTypeText(notif.type)}</span>
                            </div>
                            <p class="text-sm text-gray-700 mb-3 leading-relaxed">${notif.content}</p>
                            <div class="text-xs text-gray-500 flex items-center space-x-4">
                                <span class="flex items-center">
                                    <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"></path>
                                    </svg>
                                    发布: ${formatNotifDate(notif.publish_time)}
                                </span>
                                ${notif.expire_time ? `<span class="flex items-center text-orange-600">⏰ 过期: ${formatNotifDate(notif.expire_time)}</span>` : '<span class="text-green-600">✓ 长期有效</span>'}
                            </div>
                        </div>
                        <div class="flex space-x-2 ml-4">
                            <button onclick="deleteNotification(${notif.id})" class="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all hover:scale-110">
                                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
}

// 获取优先级文本
function getPriorityText(priority) {
    const texts = { urgent: '🚨 紧急', high: '⚠️ 重要', normal: '📌 普通', low: '💬 低' };
    return texts[priority] || priority;
}

// 获取类型文本
function getTypeText(type) {
    const texts = { weather: '🌤️ 天气', event: '🎉 活动', emergency: '🚨 紧急', promotion: '🎁 促销', general: '📢 一般' };
    return texts[type] || type;
}

// 格式化日期
function formatNotifDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (days === 1) return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

// 显示添加通知模态框
function showAddNotificationModal() {
    const modal = document.getElementById('addNotificationModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

// 关闭添加通知模态框
function closeAddNotificationModal() {
    const modal = document.getElementById('addNotificationModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        const form = document.getElementById('addNotificationForm');
        if (form) form.reset();
    }
}

// 提交添加通知
async function submitAddNotification() {
    const form = document.getElementById('addNotificationForm');
    if (!form) return;

    const formData = new FormData(form);
    const data = {
        title: formData.get('title'),
        content: formData.get('content'),
        type: formData.get('type'),
        priority: formData.get('priority'),
        publish_time: formData.get('publish_time') || new Date().toISOString(),
        expire_time: formData.get('expire_time') || null,
        created_by: 1,
        status: 'published'
    };

    try {
        const response = await fetch('/api/notifications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            showNotification('✅ 通知发布成功！用户可在通知页面查看', 'success');
            closeAddNotificationModal();
            loadNotifications();
        } else {
            showNotification('❌ ' + (result.message || '发布失败'), 'error');
        }
    } catch (error) {
        console.error('发布通知失败:', error);
        showNotification('❌ 发布通知失败，请检查网络连接', 'error');
    }
}

// 删除通知
async function deleteNotification(id) {
    if (!confirm('🗑️ 确定要删除这条通知吗？\n\n此操作不可恢复，删除后用户将无法看到这条通知。')) {
        return;
    }

    try {
        const response = await fetch(`/api/notifications/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });

        const result = await response.json();
        if (result.success) {
            showNotification('✅ 通知删除成功！', 'success');
            loadNotifications();
        } else {
            showNotification('❌ ' + (result.message || '删除失败'), 'error');
        }
    } catch (error) {
        console.error('删除通知失败:', error);
        showNotification('❌ 删除通知失败', 'error');
    }
}

/* 重要：在loadDashboardData()函数的"await loadOrders();"之后添加以下一行：*/
// await loadNotifications();
