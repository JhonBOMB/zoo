// Beijing Zoo - User Authentication Module

// API基础URL
const API_BASE = 'http://localhost:3000/api';

/**
 * 检查用户是否已登录
 * @returns {boolean} 是否已登录
 */
function isUserLoggedIn() {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const currentUser = localStorage.getItem('currentUser');

    console.log('检查登录状态:', {
        token: !!token,
        userId: !!userId,
        currentUser: !!currentUser
    });

    // 严格条件：必须同时有token、userId和currentUser才认为已登录
    const isLoggedIn = !!(token && userId && currentUser);

    console.log('最终登录状态:', isLoggedIn);
    return isLoggedIn;
}

/**
 * 获取当前登录用户信息
 * @returns {Object|null} 用户信息或null
 */
function getCurrentUser() {
    if (!isUserLoggedIn()) {
        console.log('getCurrentUser: 用户未登录，返回null');
        return null;
    }

    const userStr = localStorage.getItem('currentUser');
    const currentUser = userStr ? JSON.parse(userStr) : null;

    console.log('getCurrentUser 返回用户信息:', currentUser);
    return currentUser;
}

/**
 * 用户注册
 * @param {Object} userData 用户注册数据
 * @returns {Object} 注册结果
 */
async function registerUser(userData) {
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        if (result.success) {
            // 保存所有必要的用户数据
            localStorage.setItem('authToken', result.token);
            localStorage.setItem('userId', result.user.id);
            localStorage.setItem('userName', result.user.username);
            localStorage.setItem('userToken', result.token); // 添加userToken
            localStorage.setItem('currentUser', JSON.stringify(result.user));
            localStorage.setItem('userEmail', result.user.email || '');
            localStorage.setItem('isAdmin', result.user.isAdmin ? 'true' : 'false');

            console.log('注册成功，保存用户数据:', result.user);
            return { success: true, user: result.user };
        } else {
            return { success: false, message: result.message };
        }
    } catch (error) {
        console.error('注册失败:', error);
        return { success: false, message: '网络错误，请稍后重试' };
    }
}

/**
 * 用户登录
 * @param {string} username 用户名或邮箱
 * @param {string} password 密码
 * @returns {Object} 登录结果
 */
async function loginUser(username, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (result.success) {
            // 保存所有必要的用户数据
            localStorage.setItem('authToken', result.token);
            localStorage.setItem('userId', result.user.id);
            localStorage.setItem('userName', result.user.username);
            localStorage.setItem('userToken', result.token); // 添加userToken
            localStorage.setItem('currentUser', JSON.stringify(result.user));
            localStorage.setItem('userEmail', result.user.email || '');
            localStorage.setItem('isAdmin', result.user.isAdmin ? 'true' : 'false');

            console.log('登录成功，保存用户数据:', result.user);
            return { success: true, user: result.user };
        } else {
            return { success: false, message: result.message };
        }
    } catch (error) {
        console.error('登录失败:', error);
        return { success: false, message: '网络错误，请稍后重试' };
    }
}

/**
 * 获取认证token
 * @returns {string|null} 认证token
 */
function getAuthToken() {
    return localStorage.getItem('authToken');
}

/**
 * 更新用户信息
 * @param {Object} profileData 用户信息数据
 * @returns {Object} 更新结果
 */
async function updateUserProfile(profileData) {
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });

        const result = await response.json();

        if (result.success) {
            // 更新本地用户信息
            const currentUser = getCurrentUser();
            const updatedUser = { ...currentUser, ...profileData };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));

            return { success: true };
        } else {
            return { success: false, message: result.message };
        }
    } catch (error) {
        console.error('更新用户信息失败:', error);
        return { success: false, message: '网络错误，请稍后重试' };
    }
}

/**
 * 获取用户详细信息
 * @returns {Object} 用户信息结果
 */
async function getUserProfile() {
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (result.success) {
            return { success: true, data: result.data };
        } else {
            return { success: false, message: result.message };
        }
    } catch (error) {
        console.error('获取用户信息失败:', error);
        return { success: false, message: '网络错误，请稍后重试' };
    }
}

/**
 * 验证token是否有效
 * @returns {boolean} token是否有效
 */
async function validateToken() {
    try {
        const token = getAuthToken();
        if (!token) return false;

        const response = await fetch(`${API_BASE}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        return response.ok;
    } catch (error) {
        console.error('Token验证失败:', error);
        return false;
    }
}

/**
 * 自动登录检查
 * @returns {boolean} 是否已自动登录
 */
async function checkAutoLogin() {
    const token = getAuthToken();
    if (!token) return false;

    const isValid = await validateToken();
    if (!isValid) {
        // Token无效，清除本地数据
        logoutUser();
        return false;
    }

    return true;
}

/**
 * 表单验证函数
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function validateUsername(username) {
    return username.length >= 3 && username.length <= 20;
}

/**
 * 显示错误消息
 * @param {string} message 错误消息
 * @param {string} elementId 目标元素ID
 */
function showError(message, elementId = null) {
    if (window.BeijingZoo && window.BeijingZoo.showError) {
        window.BeijingZoo.showError(message);
        return;
    }

    const errorDiv = document.createElement('div');
    errorDiv.className = 'bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4';
    errorDiv.textContent = message;

    const targetElement = elementId ? document.getElementById(elementId) : document.body;
    targetElement.appendChild(errorDiv);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

/**
 * 显示成功消息
 * @param {string} message 成功消息
 * @param {string} elementId 目标元素ID
 */
function showSuccess(message, elementId = null) {
    if (window.BeijingZoo && window.BeijingZoo.showSuccess) {
        window.BeijingZoo.showSuccess(message);
        return;
    }

    const successDiv = document.createElement('div');
    successDiv.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4';
    successDiv.textContent = message;

    const targetElement = elementId ? document.getElementById(elementId) : document.body;
    targetElement.appendChild(successDiv);

    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

/**
 * 用户登出
 */
function logoutUser() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userData');
    localStorage.removeItem('userOrders');
    localStorage.removeItem('favorites');
    localStorage.removeItem('userPreferences');
}

// 导出函数供其他模块使用
window.UserAuth = {
    registerUser,
    loginUser,
    getCurrentUser,
    getAuthToken,
    isUserLoggedIn,
    logoutUser,
    updateUserProfile,
    getUserProfile,
    validateToken,
    checkAutoLogin,
    validateEmail,
    validatePassword,
    validateUsername,
    showError,
    showSuccess,
    updateUserUI,
    isAdmin,
    logoutAll,
    showNotification
};


/**
 * 检查是否是管理员
 * @returns {boolean} 是否是管理员
 */
function isAdmin() {
    return localStorage.getItem('isAdmin') === 'true';
}

/**
 * 管理员登录
 * @param {Object} adminData 管理员数据
 */
function loginAdmin(adminData) {
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('adminToken', adminData.token);
    localStorage.setItem('adminUser', adminData.username);
    localStorage.setItem('adminId', adminData.id);
}

/**
 * 管理员登出
 */
function logoutAdmin() {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('adminId');
}

/**
 * 完全登出（用户+管理员）
 */
function logoutAll() {
    logoutUser();
    logoutAdmin();

    // 更新UI状态
    updateUserUI();

    // 显示通知
    showNotification('已成功退出登录', 'success');
}

/**
 * 更新UI显示的用户状态
 * 修复：正确处理用户登录状态显示
 */
function updateUserUI() {
    try {
        const user = getCurrentUser();
        const isAdminUser = isAdmin();

        console.log('updateUserUI - 用户状态:', { user: user, isAdmin: isAdminUser });

        // 更新导航栏显示 - 使用主页面实际的DOM结构
        const authGuest = document.querySelector('.auth-guest');
        const authUser = document.querySelector('.auth-user');
        const userNameElements = document.querySelectorAll('.user-name, .user-menu-name');
        const userEmailElements = document.querySelectorAll('.user-menu-email');
        const userAvatarText = document.querySelector('.user-avatar-text');
        const adminBadges = document.querySelectorAll('.admin-badge, .admin-badge-menu');

        if (user) {
            // 用户已登录
            console.log('用户已登录，切换到登录状态');

            if (authGuest) authGuest.style.display = 'none';
            if (authUser) authUser.style.display = 'flex';

            // 更新用户信息显示
            userNameElements.forEach(el => {
                el.textContent = user.username || user.name || '用户';
            });

            userEmailElements.forEach(el => {
                el.textContent = user.email || '';
            });

            if (userAvatarText) {
                const displayName = user.username || user.name || '用';
                userAvatarText.textContent = displayName.charAt(0).toUpperCase();
            }

            // 管理员标识
            if (isAdminUser) {
                adminBadges.forEach(badge => {
                    badge.classList.remove('hidden');
                });
            } else {
                adminBadges.forEach(badge => {
                    badge.classList.add('hidden');
                });
            }
        } else {
            // 用户未登录
            console.log('用户未登录，切换到游客状态');

            if (authGuest) authGuest.style.display = 'flex';
            if (authUser) authUser.style.display = 'none';

            if (adminBadges && adminBadges.length > 0) {
                adminBadges.forEach(badge => {
                    badge.classList.add('hidden');
                });
            }
        }
    } catch (error) {
        console.error('更新用户UI时发生错误:', error);
        // 出现错误时默认显示为未登录状态
        const authGuest = document.querySelector('.auth-guest');
        const authUser = document.querySelector('.auth-user');
        const adminBadges = document.querySelectorAll('.admin-badge, .admin-badge-menu');

        if (authGuest) authGuest.style.display = 'flex';
        if (authUser) authUser.style.display = 'none';

        if (adminBadges && adminBadges.length > 0) {
            adminBadges.forEach(badge => {
                badge.classList.add('hidden');
            });
        }
    }
}

/**
 * 检查并验证登录状态
 * 如果令牌无效，自动登出
 */
async function validateLoginStatus() {
    const token = localStorage.getItem('userToken');
    const adminToken = localStorage.getItem('adminToken');

    if (token) {
        try {
            // 验证用户令牌
            const response = await fetch('/api/users/' + localStorage.getItem('userId'), {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                // 令牌无效，自动登出
                logoutUser();
                showNotification('登录状态已失效，请重新登录', 'warning');
            }
        } catch (error) {
            console.error('验证登录状态失败:', error);
        }
    }

    if (adminToken) {
        try {
            // 验证管理员令牌
            const response = await fetch('/api/admin/profile', {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });

            if (!response.ok) {
                // 管理员令牌无效，自动登出
                logoutAdmin();
                showNotification('管理员登录已失效，请重新登录', 'warning');
            }
        } catch (error) {
            console.error('验证管理员状态失败:', error);
        }
    }
}

/**
 * 显示通知消息
 * @param {string} message 消息内容
 * @param {string} type 消息类型（success, error, warning, info）
 */
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        type === 'warning' ? 'bg-yellow-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // 3秒后自动移除
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

/**
 * 页面加载时检查登录状态
 */
document.addEventListener('DOMContentLoaded', function() {
    // 更新UI显示
    updateUserUI();

    // 验证登录状态（可选，根据需要启用）
    // validateLoginStatus();

    // 绑定登出按钮事件
    const logoutButtons = document.querySelectorAll('.logout-button');
    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('确定要退出登录吗？')) {
                logoutAll();
                showNotification('已成功退出登录', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            }
        });
    });
});

