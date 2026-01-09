// 在admin-dashboard.html的JavaScript部分添加以下通知管理代码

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
        document.getElementById('notificationsList').innerHTML =
            '<div class="text-center text-gray-500 py-4">加载通知失败</div>';
    }
}

// 显示通知列表
function displayNotifications(notifications) {
    const container = document.getElementById('notificationsList');
    if (notifications.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-4">暂无通知数据</div>';
        return;
    }

    const priorityColors = {
        urgent: 'bg-red-100 text-red-800',
        high: 'bg-orange-100 text-orange-800',
        normal: 'bg-blue-100 text-blue-800',
        low: 'bg-gray-100 text-gray-800'
    };

    const typeColors = {
        weather: 'bg-blue-50',
        event: 'bg-purple-50',
        emergency: 'bg-red-50',
        promotion: 'bg-yellow-50',
        general: 'bg-gray-50'
    };

    container.innerHTML = notifications.map(notif => `
        <div class="border rounded-lg p-4 hover:shadow-md transition ${typeColors[notif.type] || 'bg-white'}">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                        <h4 class="font-semibold text-lg">${notif.title}</h4>
                        <span class="px-2 py-1 text-xs rounded-full ${priorityColors[notif.priority] || 'bg-gray-100'}">${getPriorityText(notif.priority)}</span>
                        <span class="px-2 py-1 text-xs rounded-full bg-gray-200">${getTypeText(notif.type)}</span>
                    </div>
                    <p class="text-sm text-gray-600 mb-2">${notif.content}</p>
                    <div class="text-xs text-gray-500">
                        <span>发布: ${formatDate(notif.publish_time)}</span>
                        ${notif.expire_time ? ` | 过期: ${formatDate(notif.expire_time)}` : ' | 长期有效'}
                    </div>
                </div>
                <div class="flex space-x-2 ml-4">
                    <button onclick="editNotification(${notif.id})" class="text-blue-500 hover:text-blue-700 text-sm">
                        编辑
                    </button>
                    <button onclick="deleteNotification(${notif.id})" class="text-red-500 hover:text-red-700 text-sm">
                        删除
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 获取优先级文本
function getPriorityText(priority) {
    const texts = {
        urgent: '紧急',
        high: '重要',
        normal: '普通',
        low: '低'
    };
    return texts[priority] || priority;
}

// 获取类型文本
function getTypeText(type) {
    const texts = {
        weather: '天气',
        event: '活动',
        emergency: '紧急',
        promotion: '促销',
        general: '一般'
    };
    return texts[type] || type;
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
}

// 显示添加通知模态框
function showAddNotificationModal() {
    document.getElementById('addNotificationModal').classList.remove('hidden');
    document.getElementById('addNotificationModal').classList.add('flex');
}

// 关闭添加通知模态框
function closeAddNotificationModal() {
    document.getElementById('addNotificationModal').classList.add('hidden');
    document.getElementById('addNotificationModal').classList.remove('flex');
    document.getElementById('addNotificationForm').reset();
}

// 提交添加通知
async function submitAddNotification() {
    const form = document.getElementById('addNotificationForm');
    const formData = new FormData(form);
    const data = {
        title: formData.get('title'),
        content: formData.get('content'),
        type: formData.get('type'),
        priority: formData.get('priority'),
        publish_time: formData.get('publish_time') || new Date().toISOString(),
        expire_time: formData.get('expire_time') || null,
        created_by: 1, // 管理员ID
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
            showNotification('通知发布成功！用户可在通知页面查看', 'success');
            closeAddNotificationModal();
            loadNotifications(); // 重新加载通知列表
        } else {
            showNotification(result.message || '发布失败', 'error');
        }
    } catch (error) {
        console.error('发布通知失败:', error);
        showNotification('发布通知失败', 'error');
    }
}

// 删除通知
async function deleteNotification(id) {
    if (!confirm('确定要删除这条通知吗？此操作不可恢复。')) {
        return;
    }

    try {
        const response = await fetch(`/api/notifications/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });

        const result = await response.json();
        if (result.success) {
            showNotification('通知删除成功！', 'success');
            loadNotifications(); // 重新加载通知列表
        } else {
            showNotification(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除通知失败:', error);
        showNotification('删除通知失败', 'error');
    }
}

// 编辑通知（简化版，可以扩展）
function editNotification(id) {
    showNotification('编辑功能开发中...', 'info');
}

// 在loadDashboardData函数中添加加载通知的调用
// 在loadDashboardData()函数的末尾添加：
// await loadNotifications();
