// Beijing Zoo Website - Main JavaScript

// Search functionality
const SEARCH_TARGETS = [
    { label: '首页', url: 'index.html', keywords: ['首页', 'home', 'index', '北京动物园'] },
    { label: '动物图鉴', url: 'animals.html', keywords: ['动物', '图鉴', 'animal', '国宝', '熊猫'] },
    { label: '园区地图', url: 'map.html', keywords: ['地图', '路线', '导航', 'map'] },
    { label: '科普知识', url: 'science.html', keywords: ['科普', '知识', '活动', 'science'] },
    { label: '购票预约', url: 'tickets.html', keywords: ['购票', '门票', '预约', 'ticket'] },
    { label: '个人中心', url: 'profile.html', keywords: ['个人', '中心', '订单', 'profile'] }
];

document.addEventListener('DOMContentLoaded', function() {
    const searchBtn = document.getElementById('searchBtn');
    const searchBox = document.getElementById('searchBox');
    const searchInput = searchBox ? searchBox.querySelector('input') : null;

    if (searchBtn && searchBox) {
        // Toggle search box
        searchBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            searchBox.classList.toggle('hidden');
            if (!searchBox.classList.contains('hidden') && searchInput) {
                searchInput.focus();
            }
        });

        // Close search box when clicking outside
        document.addEventListener('click', function() {
            searchBox.classList.add('hidden');
        });

        // Prevent search box from closing when clicking inside
        searchBox.addEventListener('click', function(e) {
            e.stopPropagation();
        });

        // Handle search input
        if (searchInput) {
            searchInput.addEventListener('input', function(e) {
                const query = e.target.value.toLowerCase();
                if (query.length > 0) {
                    performSearch(query);
                }
            });

            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    const query = e.target.value.toLowerCase();
                    if (query.length > 0) {
                        executeSearch(query);
                    }
                }
            });
        }
    }

    // Initialize other components
    initializeNavigation();
    initializeScrollEffects();
});

// Navigation functionality
function initializeNavigation() {
    // Highlight current page in navigation
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath.split('/').pop()) {
            link.classList.add('text-green-700', 'font-bold');
        }
    });

    // Mobile menu toggle (if needed)
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

// Scroll effects
function initializeScrollEffects() {
    const navbar = document.getElementById('navbar');
    const revealItems = document.querySelectorAll('.reveal-on-scroll');

    // 顶部导航滚动阴影与玻璃效果
    window.addEventListener('scroll', function() {
        if (!navbar) return;
        if (window.scrollY > 50) {
            navbar.classList.add('shadow-lg', 'navbar-scrolled');
        } else {
            navbar.classList.remove('shadow-lg', 'navbar-scrolled');
        }
    });

    // 首页与其他页面的通用滚动出现动画
    if ('IntersectionObserver' in window && revealItems.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.22,
            rootMargin: '0px 0px -10% 0px'
        });

        revealItems.forEach(item => observer.observe(item));
    } else {
        // 兼容不支持 IntersectionObserver 的旧环境
        revealItems.forEach(item => item.classList.add('is-visible'));
    }
}

// Search functionality
function performSearch(query) {
    const suggestion = findSearchTarget(query);
    if (suggestion) {
        console.log(`找到匹配：${suggestion.label}`);
    } else {
        console.log('未找到匹配的功能入口');
    }
}

function executeSearch(query) {
    const target = findSearchTarget(query);
    if (target) {
        window.location.href = target.url;
    } else {
        showError('未找到相关内容，请尝试输入“动物”“购票”“地图”等关键词。');
    }
}

function findSearchTarget(query) {
    if (!query) return null;
    const lowerQuery = query.toLowerCase();

    return SEARCH_TARGETS.find(target =>
        target.keywords.some(keyword => keyword.toLowerCase().includes(lowerQuery) || lowerQuery.includes(keyword.toLowerCase()))
    ) || null;
}

// Utility functions
function formatPrice(price) {
    return '¥' + price.toFixed(2);
}

function formatDate(date) {
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function formatTime(time) {
    return time.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Animal data helper
function getAnimalType(animal) {
    if (animal.tags.includes('国宝')) return 'national';
    if (animal.tags.includes('本土')) return 'local';
    if (animal.tags.includes('海洋馆')) return 'ocean';
    return 'normal';
}

// Storage helpers
function saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

// User preferences
function saveUserPreferences(prefs) {
    saveToLocalStorage('userPreferences', prefs);
}

function getUserPreferences() {
    return getFromLocalStorage('userPreferences') || {};
}

// Favorites functionality
function toggleFavorite(animalId) {
    const favorites = getFromLocalStorage('favorites') || [];
    const index = favorites.indexOf(animalId);

    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(animalId);
    }

    saveToLocalStorage('favorites', favorites);
    updateFavoriteButtons();
    return index === -1; // true if added, false if removed
}

function isFavorite(animalId) {
    const favorites = getFromLocalStorage('favorites') || [];
    return favorites.includes(animalId);
}

function updateFavoriteButtons() {
    const favoriteButtons = document.querySelectorAll('.favorite-btn');
    favoriteButtons.forEach(btn => {
        const animalId = btn.dataset.animalId;
        const icon = btn.querySelector('svg');

        if (isFavorite(animalId)) {
            icon.classList.remove('favorite-icon');
            icon.classList.add('favorite-icon-active');
            btn.classList.add('text-red-500');
        } else {
            icon.classList.remove('favorite-icon-active');
            icon.classList.add('favorite-icon');
            btn.classList.remove('text-red-500');
        }
    });
}

// Loading states
function showLoading(element) {
    element.disabled = true;
    element.dataset.originalText = element.textContent;
    element.innerHTML = '<span class="inline-block animate-spin">⚪</span> 加载中...';
}

function hideLoading(element) {
    element.disabled = false;
    element.textContent = element.dataset.originalText || element.textContent;
}

// Error handling
function showError(message, element) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4';
    errorDiv.textContent = message;

    if (element) {
        element.parentNode.insertBefore(errorDiv, element);
    } else {
        document.body.prepend(errorDiv);
    }

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4';
    successDiv.textContent = message;

    document.body.prepend(successDiv);

    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

function showInfo(message) {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    infoDiv.textContent = message;
    document.body.appendChild(infoDiv);

    setTimeout(() => {
        infoDiv.remove();
    }, 3000);
}

// Modal functionality
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Close modals on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('[id$="Modal"]:not(.hidden)');
        modals.forEach(modal => {
            closeModal(modal.id);
        });
    }
});

// Form validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^1[3-9]\d{9}$/;
    return re.test(phone);
}

// Animation helpers
function fadeIn(element, duration = 300) {
    element.style.opacity = 0;
    element.style.display = 'block';

    let start = null;
    function animate(timestamp) {
        if (!start) start = timestamp;
        const progress = timestamp - start;
        const opacity = progress / duration;

        if (opacity < 1) {
            element.style.opacity = opacity;
            requestAnimationFrame(animate);
        } else {
            element.style.opacity = 1;
        }
    }

    requestAnimationFrame(animate);
}

function fadeOut(element, duration = 300) {
    let start = null;
    const initialOpacity = element.style.opacity || 1;

    function animate(timestamp) {
        if (!start) start = timestamp;
        const progress = timestamp - start;
        const opacity = initialOpacity * (1 - progress / duration);

        if (opacity > 0) {
            element.style.opacity = opacity;
            requestAnimationFrame(animate);
        } else {
            element.style.display = 'none';
            element.style.opacity = initialOpacity;
        }
    }

    requestAnimationFrame(animate);
}

// Global logout function to ensure complete cleanup
function globalLogout() {
    // Clear all user-related localStorage data
    const userKeys = [
        'authToken', 'userId', 'userName', 'currentUser',
        'userToken', 'userEmail', 'userPhone', 'userData',
        'userOrders', 'favorites', 'userPreferences',
        'isAdmin', 'adminToken', 'adminUser', 'adminId'
    ];

    userKeys.forEach(key => {
        localStorage.removeItem(key);
    });

    // Clear session storage as well
    sessionStorage.clear();

    // Show success message
    if (window.BeijingZoo && window.BeijingZoo.showSuccess) {
        window.BeijingZoo.showSuccess('已安全退出登录');
    }

    // Redirect to home page
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Export for use in other modules
window.BeijingZoo = {
    toggleFavorite,
    isFavorite,
    saveToLocalStorage,
    getFromLocalStorage,
    formatPrice,
    formatDate,
    formatTime,
    showLoading,
    hideLoading,
    showError,
    showSuccess,
    showInfo,
    openModal,
    closeModal,
    validateEmail,
    validatePhone,
    fadeIn,
    fadeOut,
    globalLogout
};