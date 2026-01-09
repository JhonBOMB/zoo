// Beijing Zoo Admin Dashboard JavaScript

let animals = [];
let filteredAnimals = [];
let currentPage = 1;
let itemsPerPage = 10;
let selectedAnimals = new Set();
let currentFilter = 'all';
let editingAnimalId = null;
let uploadedImages = [];

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAccess();
    loadAnimalsData();
    setupEventListeners();
});

// Check if user has admin access
function checkAdminAccess() {
    const isAdmin = getFromLocalStorage('isAdmin') || false;
    if (!isAdmin) {
        alert('请先登录管理员账号');
        window.location.href = 'profile.html';
        return;
    }
}

// Load animals data
function loadAnimalsData() {
    // Try to load from localStorage first, then fetch from JSON
    const storedAnimals = getFromLocalStorage('animalsData');
    if (storedAnimals && storedAnimals.length > 0) {
        // 检查数据格式，如果是前端格式则转换
        animals = convertToAdminFormat(storedAnimals);
        filteredAnimals = [...animals];
        renderTable();
        updatePagination();
    } else {
        // Load from animals.json
        fetch('data/animals.json')
            .then(response => response.json())
            .then(data => {
                const jsonAnimals = data.animals || [];
                // 转换 JSON 格式到管理端格式
                animals = convertToAdminFormat(jsonAnimals);
                filteredAnimals = [...animals];
                saveToLocalStorage('animalsData', animals);
                renderTable();
                updatePagination();
            })
            .catch(error => {
                console.error('Error loading animals data:', error);
                animals = [];
                filteredAnimals = [];
                renderTable();
                updatePagination();
            });
    }
}

// 转换数据格式：将前端格式转换为管理端格式
function convertToAdminFormat(animals) {
    return animals.map(animal => {
        // 如果已经是管理端格式（有 venue 和 animalClass），直接返回
        if (animal.venue && animal.animalClass) {
            return animal;
        }
        
        // 转换前端格式到管理端格式
        const converted = {
            id: animal.id,
            name: animal.name,
            scientificName: animal.scientificName,
            animalClass: animal.basicInfo?.classification?.split('-')[0] || '未分类',
            size: animal.basicInfo?.size || '',
            lifespan: animal.basicInfo?.lifespan || '',
            habitat: animal.basicInfo?.habitat || animal.habitat || '',
            venue: animal.habitat || '未设置',
            conservationStatus: getConservationStatusFromTags(animal.tags || []),
            distribution: animal.basicInfo?.habitat || '',
            diet: getDietFromTags(animal.tags || []),
            description: animal.description || '',
            images: animal.images || [],
            createdAt: animal.createdAt || new Date().toISOString(),
            updatedAt: animal.updatedAt || new Date().toISOString()
        };
        
        return converted;
    });
}

// 从标签推断保护等级
function getConservationStatusFromTags(tags) {
    if (tags.includes('国宝')) {
        return '濒危';
    }
    return '无危';
}

// 从标签推断食性
function getDietFromTags(tags) {
    if (tags.includes('食肉')) {
        return '肉食性';
    } else if (tags.includes('食草')) {
        return '草食性';
    }
    return '杂食性';
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchAnimals, 300));
    }

    // Image upload
    const imageUpload = document.getElementById('animalImages');
    if (imageUpload) {
        imageUpload.addEventListener('change', handleImageUpload);
    }

    // Drag and drop for image upload
    const uploadArea = document.getElementById('imageUploadArea');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('drop', handleDrop);
        uploadArea.addEventListener('click', () => imageUpload.click());
    }

    // Form validation
    const animalForm = document.getElementById('animalForm');
    if (animalForm) {
        animalForm.addEventListener('submit', saveAnimal);
    }
}

// Render animals table
function renderTable() {
    const tableBody = document.getElementById('animalsTableBody');
    const emptyState = document.getElementById('emptyState');
    const totalCount = document.getElementById('totalCount');

    if (!tableBody || !emptyState || !totalCount) return;

    // Update total count
    totalCount.textContent = filteredAnimals.length;

    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageAnimals = filteredAnimals.slice(startIndex, endIndex);

    if (pageAnimals.length === 0) {
        tableBody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tableBody.innerHTML = pageAnimals.map(animal => `
        <tr class="hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="checkbox"
                       class="animal-checkbox rounded border-gray-300 text-green-600 focus:ring-green-500"
                       data-id="${animal.id}"
                       onchange="toggleAnimalSelection('${animal.id}')">
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${animal.id}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <img src="${animal.images?.[0] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjNmNGY2Ii8+CjxwYXRoIGQ9Ik0yMCAyMkMyMS4xIDIyIDIyIDIxLjEgMjIgMjBDMjIgMTguOSAyMS4xIDE4IDIwIDE4QzE4LjkgMTggMTggMTguOSAxOCAyMEMxOCAyMS4xIDE4LjkgMjIgMjAgMjJaIiBmaWxsPSIjOWNhM2FmIi8+Cjwvc3ZnPgo='}"
                         alt="${animal.name}"
                         class="w-10 h-10 rounded-full object-cover mr-3">
                    <div>
                        <div class="text-sm font-medium text-gray-900">${animal.name}</div>
                        <div class="text-sm text-gray-500">${animal.scientificName}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono text-xs">${animal.scientificName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${animal.venue || '未设置'}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="status-badge conservation-${getConservationClass(animal.conservationStatus)}">
                    ${animal.conservationStatus || '未设置'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button onclick="viewAnimal('${animal.id}')" class="action-btn btn-view">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                        查看
                    </button>
                    <button onclick="editAnimal('${animal.id}')" class="action-btn btn-edit">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                        编辑
                    </button>
                    <button onclick="deleteAnimal('${animal.id}')" class="action-btn btn-delete">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                        删除
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Get conservation status CSS class
function getConservationClass(status) {
    const classMap = {
        '极危': 'critical',
        '濒危': 'endangered',
        '易危': 'vulnerable',
        '近危': 'near-threatened',
        '无危': 'least-concern'
    };
    return classMap[status] || 'least-concern';
}

// Filter animals
function filterAnimals(filter) {
    currentFilter = filter;
    currentPage = 1;

    // Update filter button states
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`[data-filter="${filter}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Apply filter
    if (filter === 'all') {
        filteredAnimals = [...animals];
    } else {
        filteredAnimals = animals.filter(animal => {
            switch (filter) {
                case 'panda':
                    return animal.venue === '熊猫馆';
                case 'ocean':
                    return animal.venue === '海洋馆';
                case 'carnivore':
                    return animal.animalClass === '哺乳纲' && ['肉食性', '杂食性'].includes(animal.diet);
                case 'endangered':
                    return ['极危', '濒危', '易危'].includes(animal.conservationStatus);
                default:
                    return true;
            }
        });
    }

    renderTable();
    updatePagination();
}

// Search animals
function searchAnimals() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchTerm === '') {
        filteredAnimals = [...animals];
    } else {
        filteredAnimals = animals.filter(animal =>
            animal.name.toLowerCase().includes(searchTerm) ||
            animal.scientificName.toLowerCase().includes(searchTerm)
        );
    }

    currentPage = 1;
    renderTable();
    updatePagination();
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const pageNumbers = document.getElementById('paginationNumbers');

    if (!prevBtn || !nextBtn || !pageNumbers) return;

    // Update prev/next buttons
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;

    // Generate page numbers
    let pageHTML = '';
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pageHTML += `
            <button onclick="goToPage(${i})"
                    class="page-btn ${i === currentPage ? 'active' : ''}"
                    ${i === currentPage ? 'disabled' : ''}>
                ${i}
            </button>
        `;
    }

    pageNumbers.innerHTML = pageHTML;
}

// Pagination controls
function changePage(direction) {
    const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);

    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    }

    renderTable();
    updatePagination();
}

function goToPage(page) {
    currentPage = page;
    renderTable();
    updatePagination();
}

// Animal selection for batch operations
function toggleAnimalSelection(animalId) {
    const checkbox = document.querySelector(`[data-id="${animalId}"]`);
    if (checkbox.checked) {
        selectedAnimals.add(animalId);
    } else {
        selectedAnimals.delete(animalId);
    }

    updateBatchOperations();
}

function toggleSelectAll() {
    const selectAllCheckbox = document.getElementById('selectAll');
    const animalCheckboxes = document.querySelectorAll('.animal-checkbox');

    animalCheckboxes.forEach(checkbox => {
        checkbox.checked = selectAllCheckbox.checked;
        const animalId = checkbox.dataset.id;
        if (selectAllCheckbox.checked) {
            selectedAnimals.add(animalId);
        } else {
            selectedAnimals.delete(animalId);
        }
    });

    updateBatchOperations();
}

function updateBatchOperations() {
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');
    const selectedCount = document.getElementById('selectedCount');

    if (!batchDeleteBtn || !selectedCount) return;

    const count = selectedAnimals.size;
    batchDeleteBtn.disabled = count === 0;
    selectedCount.textContent = `已选择 ${count} 项`;
}

// CRUD Operations
function showAddAnimalModal() {
    editingAnimalId = null;
    uploadedImages = [];

    document.getElementById('modalTitle').textContent = '新增动物';
    document.getElementById('animalForm').reset();
    document.getElementById('imagePreview').innerHTML = '';

    const modal = document.getElementById('animalModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function editAnimal(animalId) {
    const animal = animals.find(a => a.id === animalId);
    if (!animal) return;

    editingAnimalId = animalId;
    uploadedImages = animal.images || [];

    // Populate form fields
    document.getElementById('modalTitle').textContent = '编辑动物';
    document.getElementById('animalName').value = animal.name;
    document.getElementById('scientificName').value = animal.scientificName;
    document.getElementById('animalClass').value = animal.animalClass || '';
    document.getElementById('animalSize').value = animal.size || '';
    document.getElementById('animalLifespan').value = animal.lifespan || '';
    document.getElementById('animalHabitat').value = animal.habitat || '';
    document.getElementById('animalVenue').value = animal.venue || '';
    document.getElementById('conservationStatus').value = animal.conservationStatus || '';
    document.getElementById('animalDistribution').value = animal.distribution || '';
    document.getElementById('animalDiet').value = animal.diet || '';
    document.getElementById('animalDescription').value = animal.description || '';

    // Display existing images
    displayImagePreviews();

    const modal = document.getElementById('animalModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function viewAnimal(animalId) {
    const animal = animals.find(a => a.id === animalId);
    if (!animal) return;

    const detailsHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 class="text-lg font-semibold text-gray-800 mb-4">基本信息</h3>
                <div class="space-y-3">
                    <div><strong>动物名称:</strong> ${animal.name}</div>
                    <div><strong>学名:</strong> ${animal.scientificName}</div>
                    <div><strong>分类:</strong> ${animal.animalClass || '未设置'}</div>
                    <div><strong>体型:</strong> ${animal.size || '未设置'}</div>
                    <div><strong>寿命:</strong> ${animal.lifespan || '未设置'}</div>
                    <div><strong>栖息地:</strong> ${animal.habitat || '未设置'}</div>
                    <div><strong>分布区域:</strong> ${animal.distribution || '未设置'}</div>
                    <div><strong>食性:</strong> ${animal.diet || '未设置'}</div>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-semibold text-gray-800 mb-4">关联信息</h3>
                <div class="space-y-3">
                    <div><strong>所属场馆:</strong> ${animal.venue || '未设置'}</div>
                    <div><strong>保护等级:</strong> <span class="status-badge conservation-${getConservationClass(animal.conservationStatus)}">${animal.conservationStatus || '未设置'}</span></div>
                </div>

                <h3 class="text-lg font-semibold text-gray-800 mb-4 mt-6">管理信息</h3>
                <div class="space-y-3">
                    <div><strong>数据更新时间:</strong> ${animal.updatedAt || animal.createdAt || '未知'}</div>
                    <div><strong>操作记录:</strong> ${animal.createdBy ? `创建者: ${animal.createdBy}` : '暂无记录'}</div>
                </div>
            </div>
        </div>

        ${animal.description ? `
            <div class="mt-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">动物介绍</h3>
                <div class="prose max-w-none text-gray-700">${animal.description}</div>
            </div>
        ` : ''}

        ${animal.images && animal.images.length > 0 ? `
            <div class="mt-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">动物图片</h3>
                <div class="grid grid-cols-3 gap-4">
                    ${animal.images.map(img => `
                        <div class="aspect-square rounded-lg overflow-hidden border border-gray-200">
                            <img src="${img}" alt="${animal.name}" class="w-full h-full object-cover">
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;

    document.getElementById('animalDetails').innerHTML = detailsHTML;

    const modal = document.getElementById('viewAnimalModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function deleteAnimal(animalId) {
    if (confirm('确定要删除这个动物吗？删除后前端图鉴将同步移除。')) {
        const index = animals.findIndex(a => a.id === animalId);
        if (index !== -1) {
            animals.splice(index, 1);
            saveToLocalStorage('animalsData', animals);
            // 标记数据已更新，通知前台页面刷新
            saveToLocalStorage('animalsDataUpdated', new Date().toISOString());

            // Re-apply current filter and search
            filterAnimals(currentFilter);
            searchAnimals();

            showSuccess('动物删除成功');
        }
    }
}

function confirmBatchDelete() {
    if (selectedAnimals.size === 0) return;

    // 在清空前保存删除数量
    const deletedCount = selectedAnimals.size;

    if (confirm(`确定要删除选中的 ${deletedCount} 个动物吗？删除后前端图鉴将同步移除。`)) {
        // Delete selected animals
        animals = animals.filter(animal => !selectedAnimals.has(animal.id));
        saveToLocalStorage('animalsData', animals);
        // 标记数据已更新，通知前台页面刷新
        saveToLocalStorage('animalsDataUpdated', new Date().toISOString());

        // Clear selection
        selectedAnimals.clear();
        document.getElementById('selectAll').checked = false;

        // Re-render table
        filterAnimals(currentFilter);
        searchAnimals();

        showSuccess(`成功删除 ${deletedCount} 个动物`);
        updateBatchOperations();
    }
}

// Save animal (create/update)
function saveAnimal(event) {
    event.preventDefault();

    // Validate required fields
    const requiredFields = ['animalName', 'scientificName', 'animalClass', 'animalVenue', 'conservationStatus'];
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            field.focus();
            showError('请填写所有必填字段');
            return;
        }
    }

    const animalData = {
        name: document.getElementById('animalName').value.trim(),
        scientificName: document.getElementById('scientificName').value.trim(),
        animalClass: document.getElementById('animalClass').value,
        size: document.getElementById('animalSize').value.trim(),
        lifespan: document.getElementById('animalLifespan').value.trim(),
        habitat: document.getElementById('animalHabitat').value.trim(),
        venue: document.getElementById('animalVenue').value,
        conservationStatus: document.getElementById('conservationStatus').value,
        distribution: document.getElementById('animalDistribution').value.trim(),
        diet: document.getElementById('animalDiet').value,
        description: document.getElementById('animalDescription').value.trim(),
        images: uploadedImages,
        updatedAt: new Date().toISOString(),
        updatedBy: getFromLocalStorage('adminUser') || 'admin'
    };

    if (editingAnimalId) {
        // Update existing animal
        const index = animals.findIndex(a => a.id === editingAnimalId);
        if (index !== -1) {
            animals[index] = { ...animals[index], ...animalData };
            showSuccess('动物信息更新成功');
        }
    } else {
        // Create new animal
        const newAnimal = {
            id: generateAnimalId(),
            ...animalData,
            createdAt: new Date().toISOString(),
            createdBy: getFromLocalStorage('adminUser') || 'admin'
        };
        animals.push(newAnimal);
        showSuccess('动物添加成功');
    }

    saveToLocalStorage('animalsData', animals);
    // 标记数据已更新，通知前台页面刷新
    saveToLocalStorage('animalsDataUpdated', new Date().toISOString());
    
    closeAnimalModal();

    // Re-apply current filter and search
    filterAnimals(currentFilter);
    searchAnimals();
}

// Image upload functionality
function handleImageUpload(event) {
    const files = Array.from(event.target.files);

    if (uploadedImages.length + files.length > 3) {
        showError('最多只能上传3张图片');
        return;
    }

    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedImages.push(e.target.result);
                displayImagePreviews();
            };
            reader.readAsDataURL(file);
        }
    });
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');

    const files = Array.from(event.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (uploadedImages.length + imageFiles.length > 3) {
        showError('最多只能上传3张图片');
        return;
    }

    imageFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImages.push(e.target.result);
            displayImagePreviews();
        };
        reader.readAsDataURL(file);
    });
}

function displayImagePreviews() {
    const previewContainer = document.getElementById('imagePreview');
    if (!previewContainer) return;

    previewContainer.innerHTML = uploadedImages.map((image, index) => `
        <div class="image-preview-item">
            <img src="${image}" alt="预览图片">
            <button type="button" onclick="removeImage(${index})" class="remove-btn">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    displayImagePreviews();
}

// Modal controls
function closeAnimalModal() {
    const modal = document.getElementById('animalModal');
    if (modal) {
        modal.classList.add('hidden');
    }

    // Reset form and data
    editingAnimalId = null;
    uploadedImages = [];
    document.getElementById('animalForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
}

function closeViewModal() {
    const modal = document.getElementById('viewAnimalModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Utility functions
function generateAnimalId() {
    return 'animal_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Notification functions
function showSuccess(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showError(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Get from localStorage
function getFromLocalStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return null;
    }
}

// Save to localStorage
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// Logout function
function logout() {
    if (confirm('确定要退出管理员账号吗？')) {
        // 使用全局退出函数确保完整清理
        if (window.BeijingZoo && window.BeijingZoo.globalLogout) {
            window.BeijingZoo.globalLogout();
        } else if (window.AuthManager && window.AuthManager.logoutAll) {
            window.AuthManager.logoutAll();
            window.AuthManager.showNotification('已成功退出管理员账号', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            // 降级处理，清理所有相关数据
            saveToLocalStorage('isAdmin', false);
            saveToLocalStorage('adminUser', null);
            saveToLocalStorage('adminToken', null);
            saveToLocalStorage('adminId', null);

            // 同时清理用户数据（防止同时登录）
            localStorage.removeItem('userId');
            localStorage.removeItem('userName');
            localStorage.removeItem('userToken');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userPhone');
            localStorage.removeItem('userData');
            localStorage.removeItem('userOrders');
            localStorage.removeItem('favorites');
            localStorage.removeItem('userPreferences');
            localStorage.removeItem('currentUser');
            localStorage.removeItem('authToken');

            showSuccess('已安全退出管理员账号');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    }
}