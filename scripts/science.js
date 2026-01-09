// Beijing Zoo - Science Knowledge JavaScript

// Knowledge articles data
const knowledgeArticles = {
    'panda-conservation': {
        title: '大熊猫保护：从濒危到"易危"的逆袭之路',
        category: '生态保护',
        date: '2025年1月15日',
        author: '北京动物园科研团队',
        content: `
            <h2 class="text-2xl font-bold mb-4">引言</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                2021年7月，世界自然保护联盟（IUCN）宣布将大熊猫受威胁等级从"濒危"降为"易危"，这是中国野生动物保护事业的重要里程碑。北京动物园自1955年开始饲养大熊猫，见证了这一历史性转变的全过程。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">保护成果</h2>
            <ul class="list-disc list-inside mb-6 space-y-2 text-gray-700">
                <li>野外大熊猫种群数量从上世纪80年代的1114只增加到1864只</li>
                <li>大熊猫自然保护区面积增长到2.7万平方公里</li>
                <li>人工繁育技术日趋成熟，繁育率大幅提升</li>
                <li>栖息地保护与修复工程成效显著</li>
            </ul>

            <h2 class="text-2xl font-bold mb-4 mt-8">北京动物园的贡献</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                北京动物园作为国内最早开展大熊猫饲养和研究的动物园之一，在大熊猫保护方面做出了重要贡献。园内建立的大熊猫繁育基地，
                成功繁育了多只健康的大熊猫幼崽，为野外种群复壮提供了重要的基因支持。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">科普教育</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                通过科普讲解、互动体验、主题展览等形式，北京动物园每年向数百万游客普及大熊猫保护知识，
                提高公众的环保意识，培养下一代的生态文明理念。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">未来展望</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                尽管取得了显著成就，但大熊猫保护仍面临气候变化、栖息地碎片化等挑战。
                需要继续加强保护力度，推进大熊猫国家公园建设，实现人与自然和谐共生。
            </p>
        `
    },

    'golden-monkey': {
        title: '金丝猴的"社会密码":家族结构与行为模式',
        category: '珍稀物种',
        date: '2025年1月12日',
        author: '北京动物园灵长类研究中心',
        content: `
            <h2 class="text-2xl font-bold mb-4">金丝猴简介</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                金丝猴是中国特有的珍稀灵长类动物，包括川金丝猴、滇金丝猴、黔金丝猴、怒江金丝猴四个亚种。
                北京动物园饲养的主要是川金丝猴，以其一身金黄色毛发和高山栖息环境而闻名。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">社会结构</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                金丝猴具有复杂的社会结构，以"家庭群"为基本单位。每个家庭群由1只成年雄猴、多只成年雌猴及其幼崽组成，
                数量一般在10-20只。多个家庭群还会组成更大的"全雄群"，形成复杂的社群网络。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">通讯方式</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                金丝猴拥有丰富的通讯系统，包括声音、表情、姿态等多种方式。它们发出的不同叫声具有特定的含义，
                如警戒叫声、求偶叫声、联络叫声等。面部表情和肢体动作也是重要的交流手段。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">行为特征</h2>
            <ul class="list-disc list-inside mb-6 space-y-2 text-gray-700">
                <li>晨昏活动性：主要在早晨和傍晚觅食，中午休息</li>
                <li>树栖性：大部分时间在树上活动，很少下地</li>
                <li>迁移习性：随季节变化在海拔高度间迁移</li>
                <li>社会清洁：互相梳理毛发，维持社交关系</li>
            </ul>

            <h2 class="text-2xl font-bold mb-4 mt-8">保护现状</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                金丝猴被列为国家一级保护动物，主要威胁来自栖息地破坏和人类活动干扰。
                北京动物园通过科学饲养管理，为金丝猴保护提供了重要的技术和经验支持。
            </p>
        `
    },

    'dolphin-intelligence': {
        title: '海豚的智慧：海洋中的"语言大师"',
        category: '海洋生物',
        date: '2025年1月10日',
        author: '北京动物园海洋馆研究团队',
        content: `
            <h2 class="text-2xl font-bold mb-4">海豚的智能表现</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                海豚被公认为海洋中智商最高的动物之一，它们具有复杂的大脑结构，大脑重量与体重的比例接近人类。
                海豚展现出的问题解决能力、学习能力和社会智能令人惊叹。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">声纳系统</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                海豚拥有精确的生物声纳系统，通过发出超声波并接收回声来"看见"水下世界。
                这种能力不仅能帮助它们导航和寻找食物，还能识别物体的形状、大小和材质。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">"海豚语"研究</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                科研人员发现海豚的叫声具有复杂的语法结构。它们能够通过不同的声调、频率和节奏组合来表达不同的意思，
                甚至能够给彼此"命名"——每只海豚都有独特的"口哨签名"。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">社会学习能力</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                海豚具有很强的社会学习能力，能够通过观察和模仿来掌握新技能。
                北京动物园海洋馆的海豚不仅学会了表演动作，还能够理解复杂的指令和任务。
            </p>

            <h2 class="text-2xl font-bold mb-4 mt-8">保护意义</h2>
            <p class="mb-4 text-gray-700 leading-relaxed">
                研究海豚智能不仅有助于我们理解海洋生命的奥秘，也为海洋保护提供了科学依据。
                通过了解海豚的生态需求和认知能力，我们能够更好地制定保护策略。
            </p>
        `
    }
};

// Quiz questions database
const quizQuestions = [
    {
        question: "大熊猫主要吃什么食物？",
        options: ["肉类", "竹子", "水果", "树叶"],
        correct: 1,
        explanation: "大熊猫主要以竹子为食，每天要吃掉12-38公斤的竹子。"
    },
    {
        question: "金丝猴生活在什么海拔高度的山区？",
        options: ["1000米以下", "1000-2000米", "2000-4000米", "4000米以上"],
        correct: 2,
        explanation: "金丝猴主要生活在海拔2000-4000米的高山针叶林中。"
    },
    {
        question: "北京动物园成立于哪一年？",
        options: ["1906年", "1949年", "1978年", "2008年"],
        correct: 0,
        explanation: "北京动物园成立于1906年，是中国最早开放给公众的动物园之一。"
    },
    {
        question: "海豚通过什么方式进行回声定位？",
        options: ["眼睛", "耳朵", "超声波", "电磁波"],
        correct: 2,
        explanation: "海豚通过发出超声波并接收回声来进行回声定位，这帮助它们在水中导航和捕食。"
    },
    {
        question: "以下哪种动物是国家一级保护动物？",
        options: ["小熊猫", "大熊猫", "松鼠", "兔子"],
        correct: 1,
        explanation: "大熊猫是国家一级保护动物，也是中国的国宝级动物。"
    }
];

let currentQuestionIndex = 0;
let quizScore = 0;
let selectedAnswer = null;

// Show knowledge category
function showKnowledgeCategory(category) {
    const categoryTitles = {
        'behavior': '动物行为学',
        'ecology': '生态环境',
        'conservation': '物种保护',
        'marine': '海洋生物'
    };

    const categoryDescriptions = {
        'behavior': '探索动物的觅食、繁殖、社交等复杂行为模式',
        'ecology': '了解栖息地保护与生物多样性维护的重要性',
        'conservation': '学习濒危物种保护与繁育技术',
        'marine': '探索海洋生态与海洋哺乳动物的神奇世界'
    };

    // Create modal for category content
    const modalHtml = `
        <div id="knowledgeModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-4xl w-full p-6 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold" style="font-family: 'Noto Serif SC', serif; color: #333333;">${categoryTitles[category]}</h2>
                    <button onclick="closeKnowledgeModal()" class="text-gray-400 hover:text-gray-600">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <div class="prose max-w-none">
                    <p class="text-gray-700 mb-6">${categoryDescriptions[category]}</p>

                    <!-- Feature articles for this category -->
                    <h3 class="text-xl font-semibold mb-4">相关文章</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        ${getArticlesByCategory(category).map(article => `
                            <div class="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" onclick="readArticle('${article.id}')">
                                <h4 class="font-semibold mb-2">${article.title}</h4>
                                <p class="text-sm text-gray-600 mb-2">${article.excerpt}</p>
                                <span class="text-xs text-green-600">阅读全文 →</span>
                            </div>
                        `).join('')}
                    </div>

                    <!-- Interactive elements -->
                    <div class="bg-blue-50 rounded-lg p-6">
                        <h3 class="text-lg font-semibold mb-4">互动学习</h3>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div class="text-center">
                                <button onclick="startCategoryQuiz('${category}')" class="btn-green">
                                    <svg class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                    专题测试
                                </button>
                            </div>
                            <div class="text-center">
                                <button onclick="watchCategoryVideos('${category}')" class="btn-green">
                                    <svg class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                    </svg>
                                    视频课程
                                </button>
                            </div>
                            <div class="text-center">
                                <button onclick="downloadCategoryResources('${category}')" class="btn-green">
                                    <svg class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                    学习资料
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Get articles by category
function getArticlesByCategory(category) {
    // Mock articles data
    const articles = {
        'behavior': [
            { id: 'animal-intelligence', title: '动物智商大揭秘', excerpt: '探索不同动物的认知能力' },
            { id: 'migration-patterns', title: '动物迁徙之谜', excerpt: '了解动物的导航和迁徙机制' },
            { id: 'social-structures', title: '动物社会组织', excerpt: '研究动物群体行为的复杂性' }
        ],
        'ecology': [
            { id: 'habitat-conservation', title: '栖息地保护', excerpt: '保护动物的家园' },
            { id: 'biodiversity', title: '生物多样性', excerpt: '物种多样性的重要性' },
            { id: 'climate-impact', title: '气候变化影响', excerpt: '全球变暖对动物的影响' }
        ],
        'conservation': [
            { id: 'captive-breeding', title: '人工繁育技术', excerpt: '濒危物种的人工繁育' },
            { id: 'reintroduction', title: '野外放归', excerpt: '人工繁育动物的野外放归' },
            { id: 'international-cooperation', title: '国际保护合作', excerpt: '跨境野生动物保护' }
        ],
        'marine': [
            { id: 'coral-reefs', title: '珊瑚礁生态', excerpt: '海洋中的热带雨林' },
            { id: 'whale-communication', title: '鲸鱼的歌声', excerpt: '海洋巨兽的神秘语言' },
            { id: 'deep-sea-life', title: '深海生物', excerpt: '探索未知的海底世界' }
        ]
    };

    return articles[category] || [];
}

// Read article
function readArticle(articleId) {
    const article = knowledgeArticles[articleId];
    if (!article) {
        showInfo('文章正在编辑中...');
        return;
    }

    const modalHtml = `
        <div id="articleModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-4xl w-full p-6 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-start mb-6">
                    <div>
                        <div class="flex items-center space-x-2 mb-2">
                            <span class="tag tag-local">${article.category}</span>
                            <span class="text-sm text-gray-500">${article.date}</span>
                        </div>
                        <h2 class="text-2xl font-bold" style="font-family: 'Noto Serif SC', serif; color: #333333;">${article.title}</h2>
                        <p class="text-sm text-gray-600 mt-2">作者: ${article.author}</p>
                    </div>
                    <button onclick="closeArticleModal()" class="text-gray-400 hover:text-gray-600">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <div class="prose max-w-none">
                    ${article.content}
                </div>

                <div class="mt-8 pt-6 border-t border-gray-200">
                    <div class="flex justify-between items-center">
                        <div class="flex space-x-4">
                            <button onclick="shareArticle('${articleId}')" class="text-green-600 hover:text-green-700">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.026a9.001 9.001 0 01-7.432 0m9.032-4.026A9.001 9.001 0 0112 3c-4.474 0-8.268 3.12-9.032 7.326m0 4.026A9.001 9.001 0 0012 21c4.474 0 8.268-3.12 9.032-7.326"></path>
                                </svg>
                                分享
                            </button>
                            <button onclick="bookmarkArticle('${articleId}')" class="text-red-600 hover:text-red-700">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
                                </svg>
                                收藏
                            </button>
                        </div>
                        <button onclick="closeArticleModal()" class="btn-secondary">
                            关闭
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Start quiz
function startQuiz() {
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswer = null;
    showQuizQuestion();
}

// Show quiz question
function showQuizQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        showQuizResult();
        return;
    }

    const question = quizQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

    const modalHtml = `
        <div id="quizModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-2xl w-full p-6">
                <!-- Progress bar -->
                <div class="mb-6">
                    <div class="flex justify-between text-sm text-gray-600 mb-2">
                        <span>题目 ${currentQuestionIndex + 1} / ${quizQuestions.length}</span>
                        <span id="quizScoreDisplay">得分: ${quizScore}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-green-600 h-2 rounded-full transition-all duration-300" style="width: ${progress}%"></div>
                    </div>
                </div>

                <!-- Question -->
                <h3 class="text-xl font-semibold mb-6">${question.question}</h3>

                <!-- Options -->
                <div class="space-y-3 mb-6">
                    ${question.options.map((option, index) => `
                        <button onclick="selectAnswer(${index})" id="quiz-option-${index}"
                                class="w-full text-left p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                            <span class="font-medium">${String.fromCharCode(65 + index)}.</span> ${option}
                        </button>
                    `).join('')}
                </div>

                <!-- Submit button -->
                <div class="flex justify-between">
                    <button onclick="closeQuizModal()" class="btn-secondary">
                        退出测试
                    </button>
                    <button onclick="submitQuizAnswer()" id="quizSubmitBtn" class="btn-primary" disabled>
                        确认答案
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.style.overflow = 'hidden';
}

// Select answer
function selectAnswer(index) {
    selectedAnswer = index;

    // Update button states
    document.querySelectorAll('[id^="quiz-option-"]').forEach((btn, i) => {
        if (i === index) {
            btn.classList.add('border-green-500', 'bg-green-50');
        } else {
            btn.classList.remove('border-green-500', 'bg-green-50');
        }
    });

    // Enable submit button
    document.getElementById('quizSubmitBtn').disabled = false;
}

// Submit quiz answer
function submitQuizAnswer() {
    if (selectedAnswer === null) return;

    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = selectedAnswer === question.correct;

    // Show answer feedback
    document.querySelectorAll('[id^="quiz-option-"]').forEach((btn, i) => {
        if (i === question.correct) {
            btn.classList.add('bg-green-100', 'border-green-500');
        } else if (i === selectedAnswer && !isCorrect) {
            btn.classList.add('bg-red-100', 'border-red-500');
        }
        btn.disabled = true;
    });

    // Update score
    if (isCorrect) {
        quizScore += 20;
        showSuccess('回答正确！');
    } else {
        showError(`回答错误。${question.explanation}`);
    }

    // Update score display
    const scoreDisplay = document.getElementById('quizScoreDisplay');
    if (scoreDisplay) {
        scoreDisplay.textContent = `得分: ${quizScore}`;
    }

    // Disable submit button and change to next
    const submitBtn = document.getElementById('quizSubmitBtn');
    submitBtn.textContent = currentQuestionIndex < quizQuestions.length - 1 ? '下一题' : '查看结果';
    submitBtn.onclick = () => {
        currentQuestionIndex++;
        showQuizQuestion();
    };
}

// Show quiz result
function showQuizResult() {
    const percentage = (quizScore / (quizQuestions.length * 20)) * 100;
    let message = '';

    if (percentage >= 80) {
        message = '太棒了！你是动物知识专家！';
    } else if (percentage >= 60) {
        message = '不错！继续努力学习动物知识！';
    } else {
        message = '加油！多来学习科普知识吧！';
    }

    const modalHtml = `
        <div id="quizResultModal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg max-w-md w-full p-6 text-center">
                <div class="w-24 h-24 mx-auto mb-4 flex items-center justify-center rounded-full ${percentage >= 60 ? 'bg-green-100' : 'bg-yellow-100'}">
                    <svg class="w-12 h-12 ${percentage >= 60 ? 'text-green-600' : 'text-yellow-600'}" fill="currentColor" viewBox="0 0 24 24">
                        ${percentage >= 80 ? '<path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>' : '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'}
                    </svg>
                </div>

                <h2 class="text-2xl font-bold mb-4" style="font-family: 'Noto Serif SC', serif; color: #333333;">测试完成！</h2>

                <div class="mb-4">
                    <div class="text-3xl font-bold ${percentage >= 60 ? 'text-green-600' : 'text-yellow-600'} mb-2">
                        ${quizScore} 分
                    </div>
                    <div class="text-gray-600">
                        正确率: ${percentage.toFixed(1)}%
                    </div>
                </div>

                <p class="text-gray-700 mb-6">${message}</p>

                <div class="flex space-x-3">
                    <button onclick="restartQuiz()" class="btn-green flex-1">
                        重新测试
                    </button>
                    <button onclick="closeQuizModal()" class="btn-secondary flex-1">
                        关闭
                    </button>
                </div>
            </div>
        </div>
    `;

    // Close current modal and show result
    closeQuizModal();
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// Restart quiz
function restartQuiz() {
    closeQuizModal();
    setTimeout(() => startQuiz(), 300);
}

// Other interactive functions
function startVirtualTour() {
    showInfo('虚拟导览功能正在开发中，敬请期待！');
}

function openColoringBook() {
    showInfo('涂色画册功能正在开发中，敬请期待！');
}

function viewAdoptionProgram() {
    showInfo('云养计划功能正在开发中，敬请期待！');
}

function startCategoryQuiz(category) {
    closeKnowledgeModal();
    setTimeout(() => startQuiz(), 300);
}

function watchCategoryVideos(category) {
    closeKnowledgeModal();
    showInfo('视频课程功能正在开发中，敬请期待！');
}

function downloadCategoryResources(category) {
    closeKnowledgeModal();
    showInfo('学习资料下载功能正在开发中，敬请期待！');
}

function shareArticle(articleId) {
    showInfo('分享功能正在开发中，敬请期待！');
}

function bookmarkArticle(articleId) {
    showInfo('收藏功能正在开发中，敬请期待！');
}

// Modal close functions
function closeKnowledgeModal() {
    const modal = document.getElementById('knowledgeModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function closeArticleModal() {
    const modal = document.getElementById('articleModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function closeQuizModal() {
    const modal = document.getElementById('quizModal') || document.getElementById('quizResultModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}