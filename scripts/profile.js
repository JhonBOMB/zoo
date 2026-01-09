// Beijing Zoo - Personal Center JavaScript

let currentSection = 'orders';
let userData = {};
let userOrders = [];
let userFavorites = [];

// Initialize profile page when it loads
document.addEventListener('DOMContentLoaded', function () {
    console.log('Profile页面 - 开始初始化...');

    // 等待导航栏状态更新完成
    function initializeProfile() {
        // 检查用户是否已登录
        const isLoggedIn = checkLoginStatus();
        console.log('Profile页面 - 登录状态:', isLoggedIn);

        if (!isLoggedIn) {
            // 用户未登录，显示未登录状态
            console.log('Profile页面 - 用户未登录，显示未登录状态');
            showNotLoggedInState();
            return;
        }

        // 用户已登录，显示登录后的内容
        console.log('Profile页面 - 用户已登录，显示登录内容');
        showLoggedInContent();
        loadUserData();
        loadUserOrders();
        loadUserFavorites();

        // 检查URL参数，支持跳转到特定tab
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');

        if (tab && ['orders', 'favorites', 'settings'].includes(tab)) {
            showSection(tab);
        } else {
            showSection('orders'); // 默认显示订单
        }

        checkAdminPermissions();
    }

    // 确保 UserAuth 已加载
    if (window.UserAuth) {
        initializeProfile();
    } else {
        // 等待 UserAuth 加载
        setTimeout(initializeProfile, 100);
    }
});

// 检查登录状态 - 统一使用 UserAuth
function checkLoginStatus() {
    // 优先使用 UserAuth（与 index.html 保持一致）
    if (window.UserAuth && typeof window.UserAuth.isUserLoggedIn === 'function') {
        return window.UserAuth.isUserLoggedIn();
    }

    // 降级检查：检查多种可能的登录状态标识
    const userId = localStorage.getItem('userId');
    const authToken = localStorage.getItem('authToken');
    const currentUser = localStorage.getItem('currentUser');

    // 严格条件：必须同时有userId、authToken和currentUser才认为已登录
    return !!(userId && authToken && currentUser);
}

// 显示未登录状态
function showNotLoggedInState() {
    const notLoggedInState = document.getElementById('notLoggedInState');
    const loggedInContent = document.getElementById('loggedInContent');

    if (notLoggedInState) {
        notLoggedInState.classList.remove('hidden');
    }
    if (loggedInContent) {
        loggedInContent.classList.add('hidden');
    }

    // 同时更新导航栏状态为未登录
    updateNavbarForLogout();
}

// 显示已登录内容
function showLoggedInContent() {
    const notLoggedInState = document.getElementById('notLoggedInState');
    const loggedInContent = document.getElementById('loggedInContent');

    if (notLoggedInState) {
        notLoggedInState.classList.add('hidden');
    }
    if (loggedInContent) {
        loggedInContent.classList.remove('hidden');
    }

    // 同时更新导航栏状态为已登录
    updateNavbarForLogin();
}

// 更新导航栏为未登录状态
function updateNavbarForLogout() {
    const authGuest = document.querySelector('.auth-guest');
    const authUser = document.querySelector('.auth-user');

    if (authGuest) authGuest.style.display = 'flex';
    if (authUser) authUser.style.display = 'none';
}

// 更新导航栏为已登录状态
function updateNavbarForLogin() {
    const user = window.UserAuth ? window.UserAuth.getCurrentUser() : null;
    const isAdmin = window.UserAuth ? window.UserAuth.isAdmin() : (localStorage.getItem('isAdmin') === 'true');

    if (!user) return;

    const authGuest = document.querySelector('.auth-guest');
    const authUser = document.querySelector('.auth-user');

    if (authGuest) authGuest.style.display = 'none';
    if (authUser) authUser.style.display = 'flex';

    // 更新用户信息显示
    const userNameElements = document.querySelectorAll('.user-name, .user-menu-name');
    const userEmailElements = document.querySelectorAll('.user-menu-email');
    const userAvatarText = document.querySelector('.user-avatar-text');
    const adminBadges = document.querySelectorAll('.admin-badge, .admin-badge-menu');

    userNameElements.forEach(el => {
        el.textContent = user.username || user.name || '用户';
    });

    userEmailElements.forEach(el => {
        el.textContent = user.email || '';
    });

    if (userAvatarText) {
        userAvatarText.textContent = (user.username || user.name || '用').charAt(0).toUpperCase();
    }

    if (isAdmin) {
        adminBadges.forEach(badge => {
            badge.classList.remove('hidden');
        });
    }
}

// Load user data from MySQL database
async function loadUserData() {
    try {
        // 检查登录状态
        if (!checkLoginStatus()) {
            showNotLoggedInState();
            return;
        }

        // 使用 UserAuth 获取当前用户信息（与 index.html 保持一致）
        let currentUser = null;
        if (window.UserAuth && typeof window.UserAuth.getCurrentUser === 'function') {
            currentUser = window.UserAuth.getCurrentUser();
        }

        // 如果 UserAuth 没有返回用户，尝试从 localStorage 构建
        if (!currentUser) {
            const userId = localStorage.getItem('userId');
            const userName = localStorage.getItem('userName');
            const userEmail = localStorage.getItem('userEmail');
            const userPhone = localStorage.getItem('userPhone');

            if (userId && userName) {
                currentUser = {
                    id: userId,
                    username: userName,  // 统一使用 username 字段
                    email: userEmail || '',
                    phone: userPhone || ''
                };
            } else {
                showNotLoggedInState();
                return;
            }
        }

        // 从MySQL数据库获取用户数据
        const response = await fetch(`/api/users/${currentUser.id}`);
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                // 转换数据库格式到前端格式
                userData = convertUserData(result.data);
            } else {
                throw new Error(result.message);
            }
        } else {
            throw new Error('Failed to fetch user data');
        }

        // Update UI with user data
        updateUserInfo();

    } catch (error) {
        console.error('Error loading user data from database:', error);

        // 如果数据库连接失败，尝试使用本地缓存
        const fallbackUser = window.UserAuth ? window.UserAuth.getCurrentUser() : null;
        if (fallbackUser) {
            // 使用 UserAuth 中的用户信息（与 index.html 保持一致）
            userData = {
                id: fallbackUser.id,
                name: fallbackUser.username || fallbackUser.name || '用户',  // 统一字段名处理
                phone: fallbackUser.phone || '未设置',
                email: fallbackUser.email || '',
                avatar: fallbackUser.avatar || null,
                membershipLevel: '普通',
                joinDate: new Date().toISOString().split('T')[0],
                visitCount: 0
            };
            updateUserInfo();
            showError('数据库连接失败，正在使用登录信息');
        } else {
            // 用户确实未登录
            showLoginPrompt();
        }
    }
}

// Update user info display
function updateUserInfo() {
    const userName = document.getElementById('userName');
    const userPhone = document.getElementById('userPhone');
    const joinDate = document.getElementById('joinDate');
    const visitCount = document.getElementById('visitCount');
    const membershipBadge = document.getElementById('membershipBadge');
    const userAvatar = document.getElementById('userAvatar');
    const defaultAvatar = document.getElementById('defaultAvatar');

    // 统一字段名处理，兼容 username 和 name
    if (userName) userName.textContent = userData.name || userData.username || '用户';
    if (userPhone) userPhone.textContent = userData.phone;
    if (joinDate) joinDate.textContent = formatDate(new Date(userData.joinDate));
    if (visitCount) visitCount.textContent = userData.visitCount;

    // Update membership badge
    if (membershipBadge) {
        const badgeClass = userData.membershipLevel === '年卡用户' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600';
        membershipBadge.innerHTML = `<span class="px-3 py-1 text-sm rounded-full ${badgeClass}">${userData.membershipLevel}</span>`;
    }

    // Update avatar
    if (userData.avatar && userAvatar && defaultAvatar) {
        userAvatar.src = userData.avatar;
        userAvatar.classList.remove('hidden');
        defaultAvatar.classList.add('hidden');
    }
}

// Load user orders from MySQL database
async function loadUserOrders() {
    console.log('开始加载订单数据...');

    try {
        // 首先尝试从localStorage读取订单（优先级最高）
        const cachedOrders = getFromLocalStorage('userOrders');
        console.log('localStorage订单数据:', cachedOrders);

        if (cachedOrders && cachedOrders.length > 0) {
            console.log('使用localStorage订单数据:', cachedOrders.length, '个订单');
            userOrders = cachedOrders;
            updateOrdersDisplay();
            updateOrderCount();
            return; // 直接返回，不再请求API
        }

        // 如果localStorage没有数据，再尝试从API获取
        const userId = getFromLocalStorage('userId') || 1;
        console.log('尝试从API加载订单，userId:', userId);

        // 从MySQL数据库获取用户订单
        const response = await fetch(`/api/orders?userId=${userId}`);
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                // 转换数据库格式到前端格式
                userOrders = convertOrdersData(result.data);
                updateOrdersDisplay();
                updateOrderCount();
                // 保存到localStorage作为缓存
                saveToLocalStorage('userOrders', userOrders);
                console.log('从API加载订单成功:', userOrders.length, '个订单');
            } else {
                throw new Error(result.message);
            }
        } else {
            throw new Error('Failed to fetch orders');
        }
    } catch (error) {
        console.error('Error loading user orders from database:', error);

        // API失败，显示空状态
        userOrders = [];
        updateOrdersDisplay();
        updateOrderCount();
    }
}

// Load user favorites from MySQL database
async function loadUserFavorites() {
    try {
        // 获取当前用户ID
        const userId = getFromLocalStorage('userId') || 1;

        // 从MySQL数据库获取用户收藏
        const response = await fetch(`/api/favorites/${userId}`);
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                userFavorites = result.data;
                updateFavoritesDisplay();
                updateFavoriteCount();
                // 保存到localStorage作为缓存
                saveToLocalStorage('favorites', userFavorites.map(fav => fav.id));
            } else {
                throw new Error(result.message);
            }
        } else {
            throw new Error('Failed to fetch favorites');
        }
    } catch (error) {
        console.error('Error loading user favorites from database:', error);

        // 如果数据库连接失败，尝试使用本地缓存
        const favoriteIds = getFromLocalStorage('favorites') || [];

        if (favoriteIds.length > 0) {
            // 从动物数据中过滤收藏的动物
            try {
                const response = await fetch('/api/animals');
                const result = await response.json();
                if (result.success) {
                    userFavorites = result.data.filter(animal => favoriteIds.includes(animal.id));
                    updateFavoritesDisplay();
                    updateFavoriteCount();
                    showError('数据库连接失败，正在使用本地缓存数据');
                }
            } catch (fallbackError) {
                console.error('Fallback loading failed:', fallbackError);
                userFavorites = [];
                updateFavoritesDisplay();
                updateFavoriteCount();
                showError('加载收藏数据失败');
            }
        } else {
            userFavorites = [];
            updateFavoritesDisplay();
            updateFavoriteCount();
        }
    }
}

// Show section
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('hidden');
    });

    // Show selected section
    const selectedSection = document.getElementById(`${sectionName}Section`);
    if (selectedSection) {
        selectedSection.classList.remove('hidden');
    }

    // Update module highlights
    document.querySelectorAll('.function-module').forEach(module => {
        module.classList.remove('bg-green-50', 'border-green-500');
    });

    const selectedModule = document.getElementById(`${sectionName}Module`);
    if (selectedModule) {
        selectedModule.classList.add('bg-green-50', 'border-green-500');
    }

    currentSection = sectionName;
}

// Update orders display
function updateOrdersDisplay() {
    const ordersList = document.getElementById('ordersList');
    const emptyOrders = document.getElementById('emptyOrders');

    if (userOrders.length === 0) {
        if (ordersList) ordersList.classList.add('hidden');
        if (emptyOrders) emptyOrders.classList.remove('hidden');
        return;
    }

    if (ordersList) {
        ordersList.classList.remove('hidden');
        ordersList.innerHTML = userOrders.map(order => createOrderCard(order)).join('');
    }

    if (emptyOrders) {
        emptyOrders.classList.add('hidden');
    }
}

// Create order card HTML
function createOrderCard(order) {
    const statusClass = {
        'paid': 'bg-green-100 text-green-700',
        'used': 'bg-blue-100 text-blue-700',
        'cancelled': 'bg-gray-100 text-gray-600'
    };

    const statusText = {
        'paid': '已支付',
        'used': '已使用',
        'cancelled': '已取消'
    };

    const typeClass = {
        'zoo': 'tag-local',
        'ocean': 'tag-ocean',
        'combo': 'tag-national'
    };

    const typeText = {
        'zoo': '动物园门票',
        'ocean': '海洋馆门票',
        'combo': '联票'
    };

    return `
        <div class="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
                <div class="flex-1">
                    <div class="flex items-center space-x-3 mb-2">
                        <h4 class="font-semibold text-gray-800">订单号: ${order.id}</h4>
                        <span class="tag ${statusClass[order.status] || 'bg-gray-100 text-gray-600'}">${statusText[order.status] || '未知状态'}</span>
                    </div>
                    <div class="space-y-1 text-sm text-gray-600">
                        <p>参观日期: ${order.visitDate || '未设置'}</p>
                        <p>参观时段: ${getTimeSlotText(order.timeSlot)}</p>
                        <p>联系人: ${order.contactName || '未设置'}</p>
                        <p>手机号: ${order.phoneNumber || '未设置'}</p>
                        <div class="flex flex-wrap gap-2 mt-2">
                            ${order.tickets ? order.tickets.map(ticket =>
        `<span class="tag ${typeClass[ticket.category] || 'bg-gray-100 text-gray-600'}">${typeText[ticket.category] || ticket.name} × ${ticket.quantity}</span>`
    ).join('') : ''}
                        </div>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-xl font-bold" style="color: #B22222;">¥${(order.totalPrice || 0).toFixed(2)}</p>
                    <div class="mt-3 space-y-2">
                        <button onclick="viewOrderDetails('${order.id}')" class="block w-full text-left px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors">
                            查看详情
                        </button>
                        ${order.status === 'paid' ? `
                            <button onclick="refundOrder('${order.id}')" class="block w-full text-left px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors">
                                申请退票
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Update favorites display
function updateFavoritesDisplay() {
    const favoritesList = document.getElementById('favoritesList');
    const emptyFavorites = document.getElementById('emptyFavorites');

    if (userFavorites.length === 0) {
        if (favoritesList) favoritesList.classList.add('hidden');
        if (emptyFavorites) emptyFavorites.classList.remove('hidden');
        return;
    }

    if (favoritesList) {
        favoritesList.classList.remove('hidden');
        favoritesList.innerHTML = userFavorites.map(animal => createFavoriteCard(animal)).join('');
    }

    if (emptyFavorites) {
        emptyFavorites.classList.add('hidden');
    }
}

// Create favorite card HTML
function createFavoriteCard(animal) {
    const tagsHtml = animal.tags.map(tag => {
        let tagClass = '';
        if (tag === '国宝') tagClass = 'tag-national';
        else if (tag === '本土') tagClass = 'tag-local';
        else if (tag === '海洋馆') tagClass = 'tag-ocean';

        return `<span class="tag ${tagClass}">${tag}</span>`;
    }).join('');

    return `
        <div class="card hover-border-green cursor-pointer" onclick="window.location.href='animals.html#${animal.id}'">
            <div class="relative">
                <div class="aspect-square bg-gray-100 mb-3 flex items-center justify-center">
                    <img src="${animal.images[0]}" alt="${animal.name}" class="w-full h-full object-cover"
                         onerror="this.parentElement.innerHTML='<div class=\\'text-gray-400 text-center\\'><svg class=\\'w-16 h-16 mx-auto\\' fill=\\'none\\' stroke=\\'currentColor\\' viewBox=\\'0 0 24 24\\'><path stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\' stroke-width=\\'2\\' d=\\'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z\\'></path></svg><p class=\\'mt-2\\'>${animal.name}</p></div>'">
                </div>
                <div class="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                    </svg>
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-semibold mb-1">${animal.name}</h3>
                <p class="text-sm text-gray-600 mb-2">${animal.scientificName}</p>
                <div class="flex flex-wrap gap-1">
                    ${tagsHtml}
                </div>
            </div>
            <div class="p-4 pt-0 flex justify-between items-center">
                <span class="text-sm text-gray-600">${animal.habitat}</span>
                <button onclick="event.stopPropagation(); removeFavorite('${animal.id}')"
                        class="p-2 rounded-full hover:bg-red-50 transition-colors">
                    <svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                    </svg>
                </button>
            </div>
        </div>
    `;
}

// Update counts
function updateOrderCount() {
    const orderCount = document.getElementById('orderCount');
    if (orderCount) {
        orderCount.textContent = userOrders.length > 0 ? `${userOrders.length}个订单` : '暂无订单';
    }
}

function updateFavoriteCount() {
    const favoriteCount = document.getElementById('favoriteCount');
    if (favoriteCount) {
        favoriteCount.textContent = userFavorites.length > 0 ? `${userFavorites.length}个收藏` : '暂无收藏';
    }
}

// Remove favorite
function removeFavorite(animalId) {
    if (confirm('确定要取消收藏吗？')) {
        BeijingZoo.toggleFavorite(animalId);
        loadUserFavorites();
    }
}

// Handle avatar change
function handleAvatarChange(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function (e) {
            userData.avatar = e.target.result;
            saveToLocalStorage('userData', userData);
            updateUserInfo();
            showSuccess('头像更新成功');
        };
        reader.readAsDataURL(file);
    } else {
        showError('请选择有效的图片文件');
    }
}

// Edit profile
function editProfile() {
    const modalHtml = `
        <div id="editProfileModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h2 class="text-xl font-bold mb-4" style="color: #333333;">编辑个人资料</h2>

                <div class="space-y-4">
                    <div>
                        <label class="form-label">姓名</label>
                        <input type="text" id="editName" value="${userData.name}" class="form-input w-full">
                    </div>
                    <div>
                        <label class="form-label">手机号</label>
                        <input type="tel" id="editPhone" value="${userData.phone}" class="form-input w-full">
                    </div>
                    <div>
                        <label class="form-label">会员等级</label>
                        <select id="editMembership" class="form-input w-full">
                            <option value="普通游客" ${userData.membershipLevel === '普通游客' ? 'selected' : ''}>普通游客</option>
                            <option value="年卡用户" ${userData.membershipLevel === '年卡用户' ? 'selected' : ''}>年卡用户</option>
                        </select>
                    </div>
                </div>

                <div class="flex space-x-3 mt-6">
                    <button onclick="saveProfile()" class="btn-primary flex-1">保存</button>
                    <button onclick="closeEditProfileModal()" class="btn-secondary flex-1">取消</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Save profile
function saveProfile() {
    const name = document.getElementById('editName')?.value?.trim();
    const phone = document.getElementById('editPhone')?.value?.trim();
    const membership = document.getElementById('editMembership')?.value;

    if (!name) {
        showError('请输入姓名');
        return;
    }

    if (phone && !validatePhoneNumber(phone)) {
        showError('请输入正确的手机号码');
        return;
    }

    userData.name = name;
    userData.phone = phone || '未设置';
    userData.membershipLevel = membership;

    saveToLocalStorage('userData', userData);
    updateUserInfo();
    closeEditProfileModal();
    showSuccess('个人资料更新成功');
}

// Close edit profile modal
function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

// View order details
function viewOrderDetails(orderId) {
    const order = userOrders.find(o => o.id === orderId);
    if (!order) return;

    const modalHtml = `
        <div id="orderDetailsModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h2 class="text-xl font-bold mb-4" style="color: #333333;">订单详情</h2>

                <div class="space-y-3">
                    <div class="flex justify-between">
                        <span class="text-gray-600">订单号:</span>
                        <span class="font-medium">${order.id}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">参观日期:</span>
                        <span class="font-medium">${order.visitDate || '未设置'}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">参观时段:</span>
                        <span class="font-medium">${getTimeSlotText(order.timeSlot)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">联系人:</span>
                        <span class="font-medium">${order.contactName || '未设置'}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">手机号:</span>
                        <span class="font-medium">${order.phoneNumber || '未设置'}</span>
                    </div>
                    <div class="pt-3 border-t border-gray-200">
                        <p class="text-sm text-gray-600 mb-2">门票详情:</p>
                        ${order.tickets ? order.tickets.map(ticket =>
        `<div class="flex justify-between text-sm">
                                <span>${ticket.name}</span>
                                <span>×${ticket.quantity}</span>
                            </div>`
    ).join('') : ''}
                    </div>
                    <div class="pt-3 border-t border-gray-200">
                        <div class="flex justify-between text-lg font-bold">
                            <span>总计:</span>
                            <span style="color: #B22222;">¥${(order.totalPrice || 0).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <button onclick="closeOrderDetailsModal()" class="btn-primary w-full mt-6">
                    关闭
                </button>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Close order details modal
function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

// Refund order
function refundOrder(orderId) {
    if (confirm('确定要申请退票吗？退款将在1-3个工作日内原路返回。')) {
        const orderIndex = userOrders.findIndex(o => o.id === orderId);
        if (orderIndex !== -1) {
            userOrders[orderIndex].status = 'cancelled';
            saveToLocalStorage('userOrders', userOrders);
            updateOrdersDisplay();
            showSuccess('退票申请已提交，请等待审核');
        }
    }
}

// Other settings functions
function showNotificationSettings() {
    showInfo('通知设置功能正在开发中...');
}

function showAnnualCardBinding() {
    const modalHtml = `
        <div id="annualCardModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6">
                <h2 class="text-xl font-bold mb-4" style="color: #333333;">年卡绑定</h2>

                <div class="space-y-4">
                    <div>
                        <label class="form-label">年卡卡号</label>
                        <input type="text" placeholder="请输入年卡卡号" class="form-input w-full">
                    </div>
                    <div>
                        <label class="form-label">持卡人姓名</label>
                        <input type="text" placeholder="请输入持卡人姓名" class="form-input w-full">
                    </div>
                    <div>
                        <label class="form-label">身份证号</label>
                        <input type="text" placeholder="请输入身份证号" class="form-input w-full">
                    </div>
                </div>

                <div class="flex space-x-3 mt-6">
                    <button onclick="bindAnnualCard()" class="btn-primary flex-1">绑定</button>
                    <button onclick="closeAnnualCardModal()" class="btn-secondary flex-1">取消</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

function bindAnnualCard() {
    // Simulate binding process
    userData.membershipLevel = '年卡用户';
    saveToLocalStorage('userData', userData);
    updateUserInfo();
    closeAnnualCardModal();
    showSuccess('年卡绑定成功');
}

function closeAnnualCardModal() {
    const modal = document.getElementById('annualCardModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function showPasswordChange() {
    showInfo('密码修改功能正在开发中...');
}

function logout() {
    if (confirm('确定要退出登录吗？')) {
        console.log('开始清理用户数据...');

        // 1. 优先使用 UserAuth 的退出功能（与 index.html 保持一致）
        if (window.UserAuth && window.UserAuth.logoutAll) {
            console.log('调用 UserAuth.logoutAll()');
            window.UserAuth.logoutAll();
        } else {
            // 2. 降级处理：手动清理所有用户数据
            const userKeys = [
                'authToken', 'userId', 'userName', 'currentUser',
                'userToken', 'userEmail', 'userPhone', 'userData',
                'userOrders', 'favorites', 'userPreferences',
                'isAdmin', 'adminToken', 'adminUser', 'adminId'
            ];

            userKeys.forEach(key => {
                const value = localStorage.getItem(key);
                if (value) {
                    console.log(`清理localStorage: ${key}`);
                    localStorage.removeItem(key);
                }
            });

            // 清理sessionStorage
            sessionStorage.clear();
            console.log('已清理sessionStorage');

            // 清理cookies
            document.cookie.split(";").forEach(function (c) {
                document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
            });
        }

        // 3. 显示成功消息
        alert('已成功退出登录');

        // 4. 强制页面刷新并重定向
        console.log('正在重定向到首页...');
        setTimeout(() => {
            window.location.replace('index.html');
        }, 500);
    }
}

// Utility functions
function getTimeSlotText(timeSlotId) {
    const timeSlots = {
        'morning': '9:00-12:00',
        'afternoon': '13:00-16:00'
    };
    return timeSlots[timeSlotId] || '未设置';
}

function validatePhoneNumber(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
}

// Admin Authentication Functions
function checkAdminPermissions() {
    // Check if current user is admin
    const isAdmin = getFromLocalStorage('isAdmin') || false;
    const adminEntrance = document.getElementById('adminEntrance');

    if (adminEntrance) {
        if (isAdmin) {
            adminEntrance.classList.remove('hidden');
            // Add admin badge to navbar if needed
            addAdminBadge();
        } else {
            adminEntrance.classList.add('hidden');
        }
    }
}

function showAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    const error = document.getElementById('adminLoginError');
    const form = document.getElementById('adminLoginForm');

    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    if (error) {
        error.classList.add('hidden');
    }

    if (form) {
        form.reset();
    }
}

function handleAdminLogin(event) {
    event.preventDefault();

    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    const error = document.getElementById('adminLoginError');

    // Simple admin authentication (replace with proper backend in production)
    const adminCredentials = {
        username: 'admin',
        password: 'admin'
    };

    if (username === adminCredentials.username && password === adminCredentials.password) {
        // Login successful
        saveToLocalStorage('isAdmin', true);
        saveToLocalStorage('adminUser', username);

        // Close modal and redirect to admin dashboard
        closeAdminLogin();
        showSuccess('管理员登录成功');

        // Redirect to admin dashboard after short delay
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
    } else {
        // Show error
        if (error) {
            error.classList.remove('hidden');
        }
    }
}

function addAdminBadge() {
    // Add admin badge to navbar or user info section
    const userName = document.getElementById('userName');
    if (userName && !document.getElementById('adminBadge')) {
        const adminBadge = document.createElement('span');
        adminBadge.id = 'adminBadge';
        adminBadge.className = 'ml-2 px-2 py-1 text-xs bg-red-500 text-white rounded';
        adminBadge.textContent = '管理员';
        userName.parentNode.insertBefore(adminBadge, userName.nextSibling);
    }
}

function logoutAdmin() {
    if (confirm('确定要退出管理员账号吗？')) {
        // Clear admin status
        saveToLocalStorage('isAdmin', false);
        saveToLocalStorage('adminUser', null);

        showSuccess('管理员账号已退出');
        // Redirect to home page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// 转换数据库用户数据到前端格式
function convertUserData(databaseUser) {
    return {
        id: databaseUser.id,
        username: databaseUser.username,  // 统一使用 username 字段，与 UserAuth 保持一致
        name: databaseUser.username,      // 同时提供 name 字段，保持兼容性
        phone: databaseUser.phone || '未设置',
        email: databaseUser.email,
        avatar: databaseUser.avatar,
        membershipLevel: '普通', // 可以根据需要扩展会员系统
        joinDate: databaseUser.created_at || '2025-01-01',
        visitCount: 0 // 可以从访问记录中统计
    };
}

// 转换数据库订单数据到前端格式
function convertOrdersData(databaseOrders) {
    return databaseOrders.map(order => ({
        id: order.id,
        orderNumber: order.order_number,
        ticketType: order.ticket_type,
        quantity: order.quantity,
        totalPrice: parseFloat(order.total_price),
        visitDate: order.visit_date,
        status: convertOrderStatus(order.status),
        createdAt: order.created_at,
        visitorInfo: typeof order.visitor_info === 'string' ? JSON.parse(order.visitor_info) : order.visitor_info
    }));
}

// 显示登录提示（保留用于向后兼容）
function showLoginPrompt() {
    showNotLoggedInState();
}

// 使用演示账户
function useDemoAccount() {
    // 创建演示用户数据
    const demoUser = {
        id: 1,
        name: '演示用户',
        email: 'demo@beijingzoo.com',
        phone: '13800138000',
        token: 'demo_token_' + Date.now()
    };

    // 使用认证管理器登录
    if (window.AuthManager) {
        window.AuthManager.loginUser(demoUser);
        window.AuthManager.showNotification('已使用演示账户登录', 'success');

        // 重新加载页面
        setTimeout(() => {
            location.reload();
        }, 1000);
    } else {
        // 降级处理，直接使用localStorage
        localStorage.setItem('userId', demoUser.id);
        localStorage.setItem('userName', demoUser.name);
        localStorage.setItem('userToken', demoUser.token);
        localStorage.setItem('userEmail', demoUser.email);
        localStorage.setItem('userPhone', demoUser.phone);

        showNotification('已使用演示账户登录', 'success');
        setTimeout(() => {
            location.reload();
        }, 1000);
    }
}


// Utility functions for admin system
function showSuccess(message) {
    // Create and show success notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showError(message) {
    // Create and show error notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showInfo(message) {
    // Create and show info notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}