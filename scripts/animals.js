// Beijing Zoo - Animal Encyclopedia JavaScript

let currentFilter = 'all';
let animalsData = [];

// Load animals data when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadAnimalsData();
    initializeFilterDropdown();
    // 监听数据更新，如果管理端修改了数据，自动刷新
    setupDataUpdateListener();
});

// 监听数据更新
function setupDataUpdateListener() {
    let lastUpdateTime = getFromLocalStorage('animalsDataUpdated');
    
    // 每2秒检查一次数据是否更新
    setInterval(() => {
        const currentUpdateTime = getFromLocalStorage('animalsDataUpdated');
        if (currentUpdateTime && currentUpdateTime !== lastUpdateTime) {
            lastUpdateTime = currentUpdateTime;
            // 数据已更新，重新加载
            loadAnimalsData();
            if (window.BeijingZoo && window.BeijingZoo.showInfo) {
                window.BeijingZoo.showInfo('动物数据已更新，页面已刷新');
            }
        }
    }, 2000);
}

// Load animals from MySQL database
async function loadAnimalsData() {
    try {
        showLoading();

        // 从MySQL数据库获取动物数据
        const response = await fetch('/api/animals');
        if (!response.ok) {
            throw new Error('Failed to fetch animals from database');
        }

        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || 'Failed to load animals');
        }

        // 将数据库数据转换为前端显示格式
        animalsData = convertDatabaseToDisplayFormat(result.data);

        // 同时保存到localStorage作为缓存
        saveToLocalStorage('animalsData', animalsData);

        hideLoading();
        renderAnimals(animalsData);
        updateFavoriteButtons();
    } catch (error) {
        console.error('Error loading animals data from database:', error);

        // 如果数据库连接失败，尝试使用本地缓存
        try {
            const storedAnimals = getFromLocalStorage('animalsData');
            if (storedAnimals && storedAnimals.length > 0) {
                animalsData = storedAnimals;
                renderAnimals(animalsData);
                updateFavoriteButtons();
                showError('数据库连接失败，正在使用本地缓存数据');
            } else {
                // 最后fallback到JSON文件
                const response = await fetch('data/animals.json');
                const data = await response.json();
                animalsData = data.animals || [];
                renderAnimals(animalsData);
                updateFavoriteButtons();
                showError('数据库连接失败，正在使用默认数据');
            }
        } catch (fallbackError) {
            console.error('Fallback data loading failed:', fallbackError);
            showError('加载动物数据失败，请检查网络连接');
        }

        hideLoading();
    }
}

// 转换数据格式：将管理端格式转换为前端显示格式
function convertToDisplayFormat(animals) {
    return animals.map(animal => {
        // 如果已经是前端格式，直接返回
        if (animal.habitat && animal.basicInfo) {
            return animal;
        }

        // 转换管理端格式到前端格式
        const converted = {
            id: animal.id,
            name: animal.name,
            scientificName: animal.scientificName,
            category: animal.conservationStatus ? getCategoryFromStatus(animal.conservationStatus) : '本土珍稀物种',
            tags: generateTags(animal),
            habitat: animal.venue || animal.habitat || '未设置',
            habitatImage: `images/habitats/${animal.venue || 'default'}-habitat.jpg`,
            description: animal.description || `${animal.name}是${animal.animalClass || '动物'}，${animal.distribution ? `主要分布在${animal.distribution}` : ''}。`,
            conservationStory: generateConservationStory(animal),
            basicInfo: {
                classification: animal.animalClass || '未分类',
                size: animal.size || '未设置',
                lifespan: animal.lifespan || '未设置',
                habitat: animal.habitat || animal.distribution || '未设置',
                diet: animal.diet || '未设置'
            },
            images: animal.images || [`images/animals/${animal.id}-1.jpg`],
            isBeijingStar: animal.name && animal.name.includes('萌兰')
        };

        return converted;
    });
}

// 转换数据库格式到前端显示格式
function convertDatabaseToDisplayFormat(animals) {
    return animals.map(animal => {
        return {
            id: animal.id,
            name: animal.name,
            scientificName: animal.scientific_name,
            category: animal.category || '本土珍稀物种',
            tags: generateTagsFromCategory(animal.category),
            habitat: animal.habitat || '未设置',
            habitatImage: `images/habitats/${animal.habitat || 'default'}-habitat.jpg`,
            description: animal.description || `${animal.name}是${animal.category || '动物'}。`,
            conservationStory: {
                title: animal.story_title || `${animal.name}的故事`,
                content: animal.story_content || `关于${animal.name}的保护故事还在编写中...`,
                images: animal.additional_images ? JSON.parse(animal.additional_images) : [],
                funFacts: animal.fun_facts ? JSON.parse(animal.fun_facts) : []
            },
            basicInfo: {
                classification: animal.category || '未分类',
                size: '中等体型', // 可以根据需要扩展
                lifespan: animal.lifespan || '未设置',
                habitat: animal.habitat || '未设置',
                diet: animal.diet || '未设置'
            },
            images: [animal.image_url || `images/animals/${animal.id}-1.jpg`],
            isBeijingStar: animal.name && animal.name.includes('萌兰')
        };
    });
}

// 根据分类生成标签
function generateTagsFromCategory(category) {
    const tags = [];
    if (category.includes('珍稀')) tags.push('珍稀物种');
    if (category.includes('本土')) tags.push('本土明星');
    if (category.includes('保护')) tags.push('保护物种');
    return tags.length > 0 ? tags : ['特色动物'];
}

// 根据保护等级生成分类
function getCategoryFromStatus(status) {
    const statusMap = {
        '极危': '国宝级动物',
        '濒危': '国宝级动物',
        '易危': '本土珍稀物种',
        '近危': '本土珍稀物种',
        '无危': '本土珍稀物种'
    };
    return statusMap[status] || '本土珍稀物种';
}

// 生成标签
function generateTags(animal) {
    const tags = [];
    if (animal.conservationStatus === '极危' || animal.conservationStatus === '濒危') {
        tags.push('国宝');
    }
    if (animal.venue === '海洋馆') {
        tags.push('海洋馆');
    } else {
        tags.push('本土');
    }
    if (animal.diet === '肉食性') {
        tags.push('食肉');
    } else if (animal.diet === '草食性') {
        tags.push('食草');
    }
    return tags;
}

// 生成保护故事
function generateConservationStory(animal) {
    if (animal.conservationStatus === '极危' || animal.conservationStatus === '濒危') {
        return `北京动物园参与${animal.name}的保护工作，通过科学饲养和繁育技术，为这一珍稀物种的保护贡献力量。`;
    }
    return `北京动物园为${animal.name}提供了良好的生活环境，让游客能够近距离了解这一物种。`;
}

// Initialize filter dropdown
function initializeFilterDropdown() {
    const filterBtn = document.getElementById('filterBtn');
    const filterMenu = document.getElementById('filterMenu');

    if (filterBtn && filterMenu) {
        filterBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            filterMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', function() {
            filterMenu.classList.add('hidden');
        });

        filterMenu.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
}

// Filter animals
function filterAnimals(filter) {
    currentFilter = filter;
    const filterBtn = document.getElementById('filterBtn');
    const filterText = document.getElementById('filterText');
    const filterMenu = document.getElementById('filterMenu');

    // Update button text
    const filterLabels = {
        'all': '全部动物',
        'national': '国宝级动物',
        'local': '本土珍稀物种',
        'ocean': '海洋馆专属',
        'herbivore': '食草动物',
        'carnivore': '食肉动物'
    };

    if (filterText) {
        filterText.textContent = filterLabels[filter] || '全部动物';
    }

    // Close dropdown
    filterMenu.classList.add('hidden');

    // Update active filter style
    const filterOptions = document.querySelectorAll('.filter-option');
    filterOptions.forEach(option => {
        if (option.dataset.filter === filter) {
            option.classList.add('bg-green-100', 'text-green-700');
        } else {
            option.classList.remove('bg-green-100', 'text-green-700');
        }
    });

    // Filter and render animals
    const filteredAnimals = filterAnimalsData(filter);
    renderAnimals(filteredAnimals);
}

// Filter animals data based on selected filter
function filterAnimalsData(filter) {
    if (filter === 'all') {
        return animalsData;
    }

    return animalsData.filter(animal => {
        switch (filter) {
            case 'national':
                return animal.tags.includes('国宝');
            case 'local':
                return animal.tags.includes('本土');
            case 'ocean':
                return animal.tags.includes('海洋馆');
            case 'herbivore':
                return animal.tags.includes('食草');
            case 'carnivore':
                return animal.tags.includes('食肉');
            default:
                return true;
        }
    });
}

// Render animals grid
function renderAnimals(animals) {
    const grid = document.getElementById('animalsGrid');
    const emptyState = document.getElementById('emptyState');

    if (!grid) return;

    if (animals.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    grid.innerHTML = animals.map(animal => createAnimalCard(animal)).join('');
}

// Create animal card HTML
function createAnimalCard(animal) {
    const tagsHtml = animal.tags.map(tag => {
        let tagClass = '';
        if (tag === '国宝') tagClass = 'tag-national';
        else if (tag === '本土') tagClass = 'tag-local';
        else if (tag === '海洋馆') tagClass = 'tag-ocean';

        return `<span class="tag ${tagClass}">${tag}</span>`;
    }).join('');

    const beijingStarHtml = animal.isBeijingStar ?
        '<div class="beijing-star">🏆 北京名片</div>' : '';

    return `
        <div class="card animal-card hover-border-green cursor-pointer" onclick="showAnimalDetail('${animal.id}')">
            ${beijingStarHtml}
            <div class="aspect-square bg-gray-100 mb-3 flex items-center justify-center">
                <img src="${animal.images[0]}" alt="${animal.name}" class="w-full h-full object-cover"
                     onerror="this.parentElement.innerHTML='<div class=\\'text-gray-400 text-center\\'><svg class=\\'w-16 h-16 mx-auto\\' fill=\\'none\\' stroke=\\'currentColor\\' viewBox=\\'0 0 24 24\\'><path stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\' stroke-width=\\'2\\' d=\\'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z\\'></path></svg><p class=\\'mt-2\\'>${animal.name}</p></div>'">
            </div>
            <div class="p-4">
                <h3 class="heading-card mb-1">${animal.name}</h3>
                <p class="text-helper mb-2">${animal.scientificName}</p>
                <div class="flex flex-wrap gap-1">
                    ${tagsHtml}
                </div>
            </div>
            <div class="p-4 pt-0 flex justify-between items-center">
                <span class="text-sm text-gray-600">${animal.habitat}</span>
                <button class="favorite-btn p-2 rounded-full hover:bg-gray-100 transition-colors"
                        data-animal-id="${animal.id}"
                        onclick="event.stopPropagation(); toggleFavorite('${animal.id}')">
                    <svg class="w-5 h-5 favorite-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                    </svg>
                </button>
            </div>
        </div>
    `;
}

// Show animal detail modal
function showAnimalDetail(animalId) {
    const animal = animalsData.find(a => a.id === animalId);
    if (!animal) return;

    const modalHtml = `
        <div id="animalDetailModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto">
                <div class="relative">
                    <!-- Close button -->
                    <button onclick="closeAnimalDetail()" class="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>

                    <!-- Habitat image -->
                    <div class="h-64 bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                        <div class="text-white text-center">
                            <svg class="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                            </svg>
                            <p class="text-2xl font-bold">${animal.habitat}</p>
                        </div>
                    </div>

                    <div class="p-6">
                        <div class="grid md:grid-cols-2 gap-6">
                            <!-- Left column - Information -->
                            <div>
                                <div class="flex items-center justify-between mb-4">
                                    <h2 class="text-2xl font-bold text-heading">${animal.name}</h2>
                                    <button class="favorite-btn p-2 rounded-full hover:bg-gray-100 transition-colors"
                                            data-animal-id="${animal.id}"
                                            onclick="toggleFavorite('${animal.id}')">
                                        <svg class="w-5 h-5 favorite-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                                        </svg>
                                    </button>
                                </div>

                                <p class="text-helper mb-4">${animal.scientificName}</p>
                                <p class="text-body mb-6">${animal.description}</p>

                                <!-- Basic Info -->
                                <div class="mb-6">
                                    <h3 class="text-lg font-semibold text-heading mb-3">基础档案</h3>
                                    <div class="space-y-2">
                                        ${Object.entries(animal.basicInfo).map(([key, value]) => `
                                            <div class="flex">
                                                <span class="font-medium w-20 text-body">${getBasicInfoLabel(key)}：</span>
                                                <span class="text-body flex-1">${value}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <!-- Conservation Story -->
                                <div class="mb-6">
                                    <h3 class="text-lg font-semibold text-heading mb-3">保护故事</h3>
                                    <p class="text-body leading-relaxed">${animal.conservationStory}</p>
                                </div>

                                <!-- Tags -->
                                <div class="flex flex-wrap gap-2 mb-6">
                                    ${animal.tags.map(tag => {
                                        let tagClass = '';
                                        if (tag === '国宝') tagClass = 'tag-national';
                                        else if (tag === '本土') tagClass = 'tag-local';
                                        else if (tag === '海洋馆') tagClass = 'tag-ocean';

                                        return `<span class="tag ${tagClass}">${tag}</span>`;
                                    }).join('')}
                                </div>
                            </div>

                            <!-- Right column - Images -->
                            <div>
                                <div class="grid grid-cols-1 gap-4">
                                    ${animal.images.map((image, index) => `
                                        <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                            <img src="${image}" alt="${animal.name} ${index + 1}"
                                                 class="w-full h-full object-cover"
                                                 onerror="this.parentElement.innerHTML='<div class=\\'w-full h-full flex items-center justify-center text-gray-400\\'><svg class=\\'w-16 h-16\\' fill=\\'none\\' stroke=\\'currentColor\\' viewBox=\\'0 0 24 24\\'><path stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\' stroke-width=\\'2\\' d=\\'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z\\'></path></svg></div>'">
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>

                        <!-- Action buttons -->
                        <div class="flex justify-between items-center mt-6 pt-6 border-t border-gray-200">
                            <button onclick="closeAnimalDetail()" class="btn-secondary">
                                返回列表
                            </button>
                            <button onclick="goToVenue('${animal.habitat}')" class="btn-green">
                                前往场馆
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Close animal detail modal
function closeAnimalDetail() {
    const modal = document.getElementById('animalDetailModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

// Go to venue
function goToVenue(venueName) {
    closeAnimalDetail();
    window.location.href = `map.html?venue=${encodeURIComponent(venueName)}`;
}

// Get basic info label in Chinese
function getBasicInfoLabel(key) {
    const labels = {
        'classification': '分类',
        'size': '体型',
        'lifespan': '寿命',
        'habitat': '栖息地',
        'diet': '食物'
    };
    return labels[key] || key;
}

// Loading state management
function showLoading() {
    const loadingState = document.getElementById('loadingState');
    const grid = document.getElementById('animalsGrid');
    if (loadingState) loadingState.classList.remove('hidden');
    if (grid) grid.classList.add('hidden');
}

function hideLoading() {
    const loadingState = document.getElementById('loadingState');
    const grid = document.getElementById('animalsGrid');
    if (loadingState) loadingState.classList.add('hidden');
    if (grid) grid.classList.remove('hidden');
}

// Search functionality override
document.addEventListener('DOMContentLoaded', function() {
    // Extend main search functionality for animals
    const searchInput = document.querySelector('#searchBox input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase();
            if (query.length > 0 && animalsData.length > 0) {
                const filtered = animalsData.filter(animal =>
                    animal.name.toLowerCase().includes(query) ||
                    animal.scientificName.toLowerCase().includes(query) ||
                    animal.habitat.toLowerCase().includes(query)
                );
                renderAnimals(filtered);
            } else if (query.length === 0) {
                renderAnimals(filterAnimalsData(currentFilter));
            }
        });
    }
});