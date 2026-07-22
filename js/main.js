// ========================================
// 编图笔记 v4 — SwiftUI Patterns Architecture
// ========================================
// Pattern mapping (SwiftUI → Vanilla JS):
//   @Observable class  → Store (centralized reactive state)
//   View structs       → Pure render functions (data → HTML)
//   NavigationStack    → Router (centralized route definitions)
//   @Environment DI    → Explicit dependency passing
//   ForEach + id       → .map() with escapeHtml-safe rendering
//   .task {}           → debounced async operations

// ========================================
// 1. Store — Centralized State (@Observable)
//    References global variables from data.js loaded in <script> tags.
// ========================================
const Store = {
    get articles() { return typeof articles !== 'undefined' ? articles : []; },
    get categories() { return typeof categories !== 'undefined' ? categories : []; },
    get hotSearchTags() { return typeof hotSearchTags !== 'undefined' ? hotSearchTags : []; }
};

// ========================================
// 2. Router — Type-Safe Navigation (NavigationStack)
// ========================================
const Router = {
    PATHS: {
        HOME: 'index.html',
        ARTICLES: 'pages/articles.html',
        ARTICLE: 'article.html',
        SEARCH: 'pages/search.html',
        ABOUT: 'pages/about.html',
        SHORT_URL: 'pages/short-url.html'
    },

    /** Build URL with query params */
    buildUrl(path, params) {
        const qs = new URLSearchParams(params).toString();
        return qs ? path + '?' + qs : path;
    },

    /** Navigate to a page */
    navigateTo(path, params) {
        window.location.href = this.buildUrl(path, params);
    },

    /** Get a single query param from current URL */
    getParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    },

    /** Get article link for an article object */
    articleLink(article) {
        // All articles use visualPath for static HTML pages
        if (article.isVisual && article.visualPath) {
            // Direct static link - visualPath is relative to btbj root
            var loc = window.location.href;
            var base;
            var btbjMatch = loc.match(/^(.*\/btbj)\//);
            if (btbjMatch) {
                base = btbjMatch[1];
            } else {
                base = loc.replace(/\/[^/]*$/, '');
                if (base.endsWith('/pages')) {
                    base = base.replace(/\/pages$/, '');
                }
            }
            var vp = article.visualPath.replace(/^\//, '');
            return base + '/' + vp;
        }
        // Fallback - should not happen for visual articles
        return article.visualPath || '#';
    },

    /** Go to search page with query */
    goToSearch(query) {
        this.navigateTo(this.PATHS.SEARCH, { q: query });
    },

    /** Check if current path matches a given path */
    isActive(path) {
        return window.location.pathname.endsWith(path.replace(/^\//, ''));
    }
};

// ========================================
// 3. Utilities — Pure Functions
// ========================================
const Util = {
    /** Format date to Chinese locale */
    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('zh-CN', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    },

    /** Escape HTML to prevent XSS */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /** Generate URL-safe ID from heading text */
    generateHeadingId(text) {
        return text.toLowerCase()
            .replace(/[^\w一-鿿]+/g, '-')
            .replace(/^-|-$/g, '');
    },

    /** Simple debounce for scroll/search handlers */
    debounce(fn, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    },

    /** Throttle using requestAnimationFrame */
    rafThrottle(fn) {
        let ticking = false;
        return function (...args) {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                fn.apply(this, args);
                ticking = false;
            });
        };
    }
};

// ========================================
// 4. View Renderers — Pure Functions (View structs)
//    Data in → HTML string out. No side effects.
// ========================================

// --- Language Logo (like SwiftUI's LabelStyle) ---
const LOGO_MAP = {
    javascript: '<svg viewBox="0 0 24 24" fill="#F7DF1E" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2"/><text x="12" y="16" font-size="10" font-weight="bold" text-anchor="middle" fill="#000">JS</text></svg>',
    js: '<svg viewBox="0 0 24 24" fill="#F7DF1E" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2"/><text x="12" y="16" font-size="10" font-weight="bold" text-anchor="middle" fill="#000">JS</text></svg>',
    python: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#3776AB"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">Py</text></svg>',
    go: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#00ADD8"/><text x="12" y="16" font-size="9" font-weight="bold" text-anchor="middle" fill="#fff">Go</text></svg>',
    golang: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#00ADD8"/><text x="12" y="16" font-size="9" font-weight="bold" text-anchor="middle" fill="#fff">Go</text></svg>',
    typescript: '<svg viewBox="0 0 24 24" fill="#3178C6" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">TS</text></svg>',
    ts: '<svg viewBox="0 0 24 24" fill="#3178C6" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">TS</text></svg>',
    vue: '<svg viewBox="0 0 24 24" width="48" height="48"><polygon points="12,2 22,19 2,19" fill="#4FC08D"/></svg>',
    vue3: '<svg viewBox="0 0 24 24" width="48" height="48"><polygon points="12,2 22,19 2,19" fill="#4FC08D"/></svg>',
    react: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#61DAFB"/></svg>',
    node: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2" fill="#339933"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">Node</text></svg>',
    nodejs: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2" fill="#339933"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">Node</text></svg>',
    docker: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="6" width="6" height="12" rx="1" fill="#2496ED"/><rect x="9" y="3" width="6" height="15" rx="1" fill="#2496ED"/><rect x="16" y="9" width="6" height="9" rx="1" fill="#2496ED"/></svg>',
    css: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2" fill="#1572B6"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">CSS</text></svg>',
    html: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2" fill="#E34F26"/><text x="12" y="16" font-size="8" font-weight="bold" text-anchor="middle" fill="#fff">HTML</text></svg>',
    mysql: '<svg viewBox="0 0 24 24" width="48" height="48"><rect x="2" y="2" width="20" height="20" rx="2" fill="#00758F"/><text x="12" y="16" font-size="6" font-weight="bold" text-anchor="middle" fill="#fff">MySQL</text></svg>',
    redis: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#DC382D"/><text x="12" y="16" font-size="7" font-weight="bold" text-anchor="middle" fill="#fff">Redis</text></svg>',
    kubernetes: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#326CE5"/><text x="12" y="16" font-size="5" font-weight="bold" text-anchor="middle" fill="#fff">K8s</text></svg>',
    k8s: '<svg viewBox="0 0 24 24" width="48" height="48"><circle cx="12" cy="12" r="10" fill="#326CE5"/><text x="12" y="16" font-size="5" font-weight="bold" text-anchor="middle" fill="#fff">K8s</text></svg>'
};

const FALLBACK_LOGO = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.5">' +
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
    '<polyline points="14 2 14 8 20 8"></polyline>' +
    '<line x1="16" y1="13" x2="8" y2="13"></line>' +
    '<line x1="16" y1="17" x2="8" y2="17"></line>' +
    '</svg>';

function getLanguageLogo(tags) {
    for (let i = 0; i < tags.length; i++) {
        const lowerTag = tags[i].toLowerCase();
        for (const key in LOGO_MAP) {
            if (lowerTag.indexOf(key) !== -1) return LOGO_MAP[key];
        }
    }
    return FALLBACK_LOGO;
}

/** Render tag HTML with escaping */
function renderTags(tags, limit) {
    return tags.slice(0, limit).map(t => '<span class="tag">' + Util.escapeHtml(t) + '</span>').join('');
}

// --- Article Card (homepage) ---
function renderArticleCard(article, showExcerpt) {
    if (showExcerpt === undefined) showExcerpt = true;
    const link = Router.articleLink(article);
    const catName = getCategoryName(article.category);

    return '<article class="article-card" data-id="a-' + article.id + '">' +
        (catName ? '<div class="article-card-category">' + Util.escapeHtml(catName) + '</div>' : '') +
        '<h3 class="article-card-title"><a href="' + link + '">' + Util.escapeHtml(article.title) + '</a></h3>' +
        (showExcerpt ? '<p class="article-card-excerpt">' + Util.escapeHtml(article.excerpt) + '</p>' : '') +
        '<div class="article-card-footer">' +
            '<div class="article-card-meta">' +
                '<span>' +
                    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>' +
                    Util.escapeHtml(article.date) +
                '</span>' +
                '<span>' + Util.escapeHtml(article.readTime) + '</span>' +
            '</div>' +
            '<div class="article-card-tags">' + renderTags(article.tags, 3) + '</div>' +
        '</div>' +
    '</article>';
}

// --- Article List Card (articles/search page) — Clean typographic row ---
function renderArticleListCard(article) {
    const link = Router.articleLink(article);
    const catName = getCategoryName(article.category);

    return '<article class="article-list-card" data-id="a-' + article.id + '">' +
        '<div class="article-list-body">' +
            '<div class="article-list-meta-row">' +
                (catName ? '<span class="article-list-category">' + Util.escapeHtml(catName) + '</span>' : '') +
                '<span class="article-list-date">' + Util.escapeHtml(article.date) + '</span>' +
                '<span class="article-list-time">' + Util.escapeHtml(article.readTime) + '</span>' +
            '</div>' +
            '<h3 class="article-list-title"><a href="' + link + '">' + Util.escapeHtml(article.title) + '</a></h3>' +
            '<p class="article-list-excerpt">' + Util.escapeHtml(article.excerpt) + '</p>' +
        '</div>' +
    '</article>';
}

// --- Category Card ---
function renderCategoryCard(category) {
    return '<a href="' + Router.buildUrl(Router.PATHS.ARTICLES, { category: category.id }) + '" class="category-card" data-id="c-' + category.id + '">' +
        '<div class="category-icon-box">' + category.icon + '</div>' +
        '<div class="category-name">' + Util.escapeHtml(category.name) + '</div>' +
        '<div class="category-count">' + category.count + ' 篇文章</div>' +
    '</a>';
}

// --- Related Article Card ---
function renderRelatedCard(article) {
    return '<a href="' + Router.articleLink(article) + '" class="related-card">' +
        '<div class="related-card-title">' + Util.escapeHtml(article.title) + '</div>' +
    '</a>';
}

// --- Helper ---
function getCategoryName(categoryId) {
    const cat = Store.categories.find(c => c.id === categoryId);
    return cat ? cat.name : '';
}

// ========================================
// 5. DOM Helpers — Batch rendering
// ========================================
const DOM = {
    /** Set innerHTML and immediately run callback (for reveal refresh) */
    render(el, html) {
        if (!el) return;
        el.innerHTML = html;
    },

    /** Batch-render an array of items into a container */
    renderList(container, items, renderFn) {
        if (!container) return;
        container.innerHTML = items.map(renderFn).join('');
        refreshRevealContainers();
    }
};

// ========================================
// 6. Markdown Parser — Pure function
// ========================================
function parseMarkdown(content) {
    const codeBlocks = [];
    let codeBlockIndex = 0;

    let html = content.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, function (match, code) {
        const placeholder = '__CODE_BLOCK_' + codeBlockIndex + '__';
        codeBlocks.push('<pre><code>' + Util.escapeHtml(code.trim()) + '</code></pre>');
        codeBlockIndex++;
        return placeholder;
    });

    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, function (match, lang, code) {
        const placeholder = '__CODE_BLOCK_' + codeBlockIndex + '__';
        codeBlocks.push('<pre><code>' + Util.escapeHtml(code.trim()) + '</code></pre>');
        codeBlockIndex++;
        return placeholder;
    });

    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    html = html.replace(/^## (.+)$/gm, function (match, text) {
        return '<h2 id="' + Util.generateHeadingId(text) + '">' + Util.escapeHtml(text) + '</h2>';
    });
    html = html.replace(/^### (.+)$/gm, function (match, text) {
        return '<h3 id="' + Util.generateHeadingId(text) + '">' + Util.escapeHtml(text) + '</h3>';
    });
    html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>');

    // Chinese-style section headers: 一、标题 ... 二十、标题
    html = html.replace(/^([一二三四五六七八九十]{1,3})、(.+)$/gm, function (match, num, text) {
        var full = num + '、' + text;
        return '<h2 id="' + Util.generateHeadingId(full) + '">' + Util.escapeHtml(full) + '</h2>';
    });
    // Numbered sub-sections: 1.1 标题, 2.3 标题 (two-part numbers only)
    html = html.replace(/^(\d+)\.(\d+)\s+(.+)$/gm, function (match, major, minor, text) {
        var full = major + '.' + minor + ' ' + text;
        return '<h3 id="' + Util.generateHeadingId(full) + '">' + Util.escapeHtml(full) + '</h3>';
    });

    html = html.replace(/^---$/gm, '<hr>');

    // Table parsing
    const lines = html.split('\n');
    const result = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            if (i + 1 < lines.length) {
                const nextLine = lines[i + 1].trim();
                if (/^[\s|:|\-]+$/.test(nextLine) && nextLine.indexOf('-') !== -1) {
                    const headers = trimmed.split('|').slice(1, -1).map(c => c.trim());
                    i += 2;

                    const rows = [];
                    while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
                        rows.push(lines[i].split('|').slice(1, -1).map(c => c.trim()));
                        i++;
                    }

                    let tableHtml = '<table><thead><tr>';
                    headers.forEach(h => { tableHtml += '<th>' + h + '</th>'; });
                    tableHtml += '</tr></thead><tbody>';
                    rows.forEach(row => {
                        tableHtml += '<tr>';
                        row.forEach(cell => { tableHtml += '<td>' + cell + '</td>'; });
                        tableHtml += '</tr>';
                    });
                    tableHtml += '</tbody></table>';
                    result.push(tableHtml);
                    continue;
                }
            }
            result.push('<p>' + trimmed + '</p>');
            i++;
        } else if (trimmed === '') {
            i++;
        } else {
            result.push(line);
            i++;
        }
    }

    html = result.join('\n');

    html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.+<\/li>\n?)+/g, '<ul>$&</ul>');
    html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
    html = html.replace(/^> \*\*([^*]+)\*\*[：:] (.+)$/gm, '<blockquote><p><strong>$1：</strong>$2</p></blockquote>');
    html = html.replace(/^> (.+)$/gm, '<blockquote><p>$1</p></blockquote>');

    const paragraphs = html.split(/\n\n+/);
    html = paragraphs.map(function (p) {
        p = p.trim();
        if (!p) return '';
        if (p.charAt(0) === '<' && (
            p.substring(0, 2) === '<h' || p.substring(0, 3) === '<ul' ||
            p.substring(0, 4) === '<blo' || p.substring(0, 4) === '<pre' ||
            p.substring(0, 5) === '<tabl' || p.substring(0, 3) === '<hr' ||
            p.substring(0, 3) === '<li' || p.charAt(1) === 'p'
        )) {
            return p;
        }
        return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('\n');

    codeBlocks.forEach(function (code, idx) {
        html = html.replace('__CODE_BLOCK_' + idx + '__', code);
    });

    return html;
}

// ========================================
// 7. Table of Contents — Pure generation
// ========================================
function generateTableOfContents(content) {
    // Strip code blocks to avoid matching comment lines like # Phase 1
    var cleanContent = content
        .replace(/<pre><code>[\s\S]*?<\/code><\/pre>/g, '')
        .replace(/```[\s\S]*?```/g, '');

    var headings = [];

    // Markdown headings: ## and ### only (not # — reserved for article title)
    var mdHeadings = cleanContent.match(/^#{2,3} (.+)$/gm);
    if (mdHeadings) {
        mdHeadings.forEach(function (h) {
            var level = (h.match(/^#+/)[0]).length;
            headings.push({ level: level, text: h.replace(/^#+\s+/, '') });
        });
    }

    // Chinese-style section headers: 一、标题
    var cnLines = cleanContent.match(/^([一二三四五六七八九十]{1,3})、(.+)$/gm);
    if (cnLines) {
        cnLines.forEach(function (h) {
            headings.push({ level: 2, text: h.trim() });
        });
    }

    // Numbered sub-sections: 1.1 标题
    var numLines = cleanContent.match(/^(\d+)\.(\d+)\s+(.+)$/gm);
    if (numLines) {
        numLines.forEach(function (h) {
            headings.push({ level: 3, text: h.trim() });
        });
    }

    var tocList = document.getElementById('tocList');
    var tocSidebar = document.getElementById('tocSidebarContent');

    if (tocList) {
        if (headings.length === 0) {
            var wrapper = document.getElementById('articleToc');
            if (wrapper) wrapper.style.display = 'none';
        } else {
            var tocGroups = [];
            var chineseNumerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
            var currentH2 = null;
            headings.forEach(function (h) {
                if (h.level === 2) {
                    currentH2 = { h: h, children: [] };
                    tocGroups.push(currentH2);
                } else if (h.level === 3 && currentH2) {
                    var majorMatch = h.text.match(/^(\d+)\./);
                    if (majorMatch) {
                        var major = parseInt(majorMatch[1]);
                        var parentIndex = major - 1;
                        if (parentIndex >= 0 && parentIndex < tocGroups.length) {
                            tocGroups[parentIndex].children.push(h);
                        } else {
                            currentH2.children.push(h);
                        }
                    } else {
                        currentH2.children.push(h);
                    }
                } else {
                    currentH2 = { h: h, children: [] };
                    tocGroups.push(currentH2);
                }
            });

            tocList.innerHTML = tocGroups.map(function (g) {
                var hasChildren = g.children.length > 0;
                var id = Util.generateHeadingId(g.h.text);
                var onclick = hasChildren ? ' onclick="event.preventDefault();this.parentElement.classList.toggle(\'open\');"' : '';
                var link = '<a href="#' + id + '" class="toc-link"' + onclick + '>' + Util.escapeHtml(g.h.text) + '</a>';
                var children = g.children.map(function (c) {
                    var cId = Util.generateHeadingId(c.text);
                    return '<a href="#' + cId + '" class="toc-link toc-h3">' + Util.escapeHtml(c.text) + '</a>';
                }).join('');
                if (hasChildren) {
                    return '<div class="toc-group' + (hasChildren ? '' : '') + '">' + link + '<div class="toc-children">' + children + '</div></div>';
                } else {
                    return '<div class="toc-group">' + link + '</div>';
                }
            }).join('');
        }
    }

    if (tocSidebar) {
        if (headings.length === 0) {
            var sidebar = document.getElementById('articleTocSidebar');
            if (sidebar) sidebar.style.display = 'none';
        } else {
            // Group h3 under their parent h2 by matching Chinese numeral to major number
            var chineseNumerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
            var groups = [];
            var currentH2 = null;
            headings.forEach(function (h) {
                if (h.level === 2) {
                    currentH2 = { h: h, children: [] };
                    groups.push(currentH2);
                } else if (h.level === 3 && currentH2) {
                    // Try to find parent by matching major number to Chinese numeral
                    var majorMatch = h.text.match(/^(\d+)\./);
                    if (majorMatch) {
                        var major = parseInt(majorMatch[1]);
                        var parentIndex = major - 1;
                        if (parentIndex >= 0 && parentIndex < groups.length) {
                            groups[parentIndex].children.push(h);
                        } else {
                            currentH2.children.push(h);
                        }
                    } else {
                        currentH2.children.push(h);
                    }
                } else {
                    currentH2 = { h: h, children: [] };
                    groups.push(currentH2);
                }
            });

            // Build TOC HTML for sidebar
            tocSidebar.innerHTML = groups.map(function (g) {
                var hasChildren = g.children.length > 0;
                var cls = g.h.level === 2 ? 'toc-h2' : 'toc-h3';
                var id = Util.generateHeadingId(g.h.text);
                var onclick = hasChildren ? ' onclick="event.preventDefault();this.parentElement.classList.toggle(\'open\');"' : '';
                var link = '<a href="#' + id + '" class="toc-link ' + cls + '"' + onclick + '>' + Util.escapeHtml(g.h.text) + '</a>';
                var children = g.children.map(function (c) {
                    var cId = Util.generateHeadingId(c.text);
                    return '<a href="#' + cId + '" class="toc-link toc-h3">' + Util.escapeHtml(c.text) + '</a>';
                }).join('');
                if (hasChildren) {
                    return '<div class="toc-group' + (hasChildren ? '' : '') + '">' + link + '<div class="toc-children">' + children + '</div></div>';
                } else {
                    return '<div class="toc-group">' + link + '</div>';
                }
            }).join('');
        }
    }
}

// ========================================
// 8. Theme Management
// ========================================
(function initTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
        document.documentElement.classList.add('light');
    }
})();

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches && !html.classList.contains('light'));

    if (isDark) {
        html.classList.add('light');
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        html.classList.remove('light');
        localStorage.setItem('theme', 'dark');
    }
    updateThemeIcons();
}

function updateThemeIcons() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches && !html.classList.contains('light'));
    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    if (sun) sun.style.display = isDark ? 'none' : '';
    if (moon) moon.style.display = isDark ? '' : 'none';
}

// ========================================
// 9. Scroll & UI Effects
// ========================================
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    const handler = Util.rafThrottle(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 10);
    });
    window.addEventListener('scroll', handler, { passive: true });
    handler();
}

function initReadingProgress() {
    const bar = document.getElementById('readingProgress');
    if (!bar) return;
    const handler = Util.rafThrottle(() => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min((window.scrollY / docHeight) * 100, 100) : 0;
        bar.style.setProperty('--progress', progress + '%');
    });
    window.addEventListener('scroll', handler, { passive: true });
    handler();
}

function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    const handler = Util.rafThrottle(() => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });
    window.addEventListener('scroll', handler, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    handler();
}

function initTocHighlight() {
    const sidebar = document.getElementById('articleTocSidebar');
    if (!sidebar) return;
    const links = sidebar.querySelectorAll('a');
    if (links.length === 0) return;

    const headings = [];
    links.forEach(a => {
        const id = a.getAttribute('href');
        if (id && id.startsWith('#')) {
            const el = document.getElementById(id.slice(1));
            if (el) headings.push({ el, link: a });
        }
    });

    if (headings.length === 0) return;

    const handler = Util.rafThrottle(() => {
        let current = null;
        for (let i = headings.length - 1; i >= 0; i--) {
            if (headings[i].el.getBoundingClientRect().top <= 120) {
                current = headings[i].link;
                break;
            }
        }
        links.forEach(a => a.classList.remove('active'));
        if (current) current.classList.add('active');
    });
    window.addEventListener('scroll', handler, { passive: true });
    handler();
}

function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('navLinks');
    if (!btn || !nav) return;
    btn.addEventListener('click', () => nav.classList.toggle('active'));
    document.addEventListener('click', e => {
        if (!btn.contains(e.target) && !nav.contains(e.target)) {
            nav.classList.remove('active');
        }
    });
}

// ========================================
// 10. Scroll Reveal — Lazy Rendering (LazyVStack equivalent)
// ========================================
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-stagger');
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;

            if (el.classList.contains('reveal-stagger')) {
                Array.from(el.children).forEach((child, i) => {
                    setTimeout(() => child.classList.add('revealed'), i * 60);
                });
            }

            el.classList.add('revealed');
            observer.unobserve(el);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    elements.forEach(el => observer.observe(el));
}

function refreshRevealContainers() {
    document.querySelectorAll('.reveal-stagger.revealed').forEach(el => {
        Array.from(el.children).forEach((child, i) => {
            if (!child.classList.contains('revealed')) {
                setTimeout(() => child.classList.add('revealed'), i * 50);
            }
        });
    });
}

// ========================================
// 11. Ambient Parallax — Hero mouse response
// ========================================
function initAmbientParallax() {
    const hero = document.querySelector('.hero');
    const heroInner = hero ? hero.querySelector('.hero-inner') : null;
    if (!hero || !heroInner) return;

    const handler = Util.rafThrottle(e => {
        const x = (e.clientX / window.innerWidth - 0.5) * 8;
        const y = (e.clientY / window.innerHeight - 0.5) * 8;
        heroInner.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)';
    });

    document.addEventListener('mousemove', handler, { passive: true });
    hero.addEventListener('mouseleave', () => { heroInner.style.transform = ''; });
}

// ========================================
// 12. Search
// ========================================
function initSearchPage() {
    const hotTagsEl = document.getElementById('hotTags');
    if (hotTagsEl) {
        var maxCount = Math.max.apply(null, Store.hotSearchTags.map(function(t) { return t.count; }));
        hotTagsEl.innerHTML = Store.hotSearchTags.map(function(tag) {
            var ratio = tag.count / maxCount;
            var sizeClass = ratio >= 0.7 ? 'hot-tag-size-3' : ratio >= 0.4 ? 'hot-tag-size-2' : 'hot-tag-size-1';
            return '<span class="hot-tag hot-tag-with-count ' + sizeClass + '" onclick="searchWithTag(\'' + Util.escapeHtml(tag.name) + '\')">' +
                Util.escapeHtml(tag.name) +
                '<span class="hot-tag-count">' + tag.count + '</span></span>';
        }).join('');
    }

    const query = Router.getParam('q');
    if (query) {
        const input = document.getElementById('searchInput');
        if (input) input.value = query;
        performSearch();
    }
}

function performSearch() {
    const input = document.getElementById('searchInput') || document.getElementById('heroSearchInput');
    const query = input ? input.value.trim() : '';
    if (!query) return;

    if (Router.isActive(Router.PATHS.SEARCH)) {
        const results = searchArticles(query);
        displaySearchResults(results, query);
    } else {
        Router.goToSearch(query);
    }
}

function searchWithTag(tag) {
    const input = document.getElementById('searchInput');
    if (input) input.value = tag;
    performSearch();
}

function searchArticles(query) {
    const lower = query.toLowerCase();
    return Store.articles.filter(a =>
        a.title.toLowerCase().indexOf(lower) !== -1 ||
        a.content.toLowerCase().indexOf(lower) !== -1 ||
        a.tags.some(t => t.toLowerCase().indexOf(lower) !== -1)
    );
}

function displaySearchResults(results, query) {
    const searchResults = document.getElementById('searchResults');
    const resultsList = document.getElementById('resultsList');
    const resultsCount = document.getElementById('resultsCount');
    const emptyState = document.getElementById('emptyState');
    const hotSearch = document.getElementById('hotSearch');

    if (results.length === 0) {
        if (searchResults) searchResults.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
        if (hotSearch) hotSearch.classList.add('hidden');
        return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (hotSearch) hotSearch.classList.add('hidden');
    if (searchResults) searchResults.classList.remove('hidden');

    const safe = Util.escapeHtml(query);
    if (resultsCount) resultsCount.innerHTML = '找到 <strong>' + results.length + '</strong> 篇与 "<strong>' + safe + '</strong>" 相关的文章';
    DOM.renderList(resultsList, results, renderArticleListCard);
}

// ========================================
// 13. Page Initializers — Like SwiftUI App scenes
// ========================================

/** Homepage: Hero + Latest Articles + Categories */
function initHomePage() {
    DOM.renderList(document.getElementById('latestArticles'), Store.articles.slice(0, 9), a => renderArticleCard(a, true));
    DOM.renderList(document.getElementById('categoriesGrid'), Store.categories, renderCategoryCard);

    const heroInput = document.getElementById('heroSearchInput');
    if (heroInput) {
        heroInput.addEventListener('keypress', e => { if (e.key === 'Enter') performSearch(); });
    }

    const guide = document.getElementById('guideModal');
    if (guide && !localStorage.getItem('visited')) {
        guide.style.display = 'flex';
    }
}

function closeGuide() {
    const guide = document.getElementById('guideModal');
    if (guide) guide.style.display = 'none';
    localStorage.setItem('visited', 'true');
}

/** Articles page: Filter tabs + Article list */
function initArticlesPage() {
    const tabs = document.getElementById('categoryTabs');
    if (!tabs) return;

    tabs.innerHTML = '<button class="filter-tab active" data-category="all">全部</button>' +
        Store.categories.map(c => '<button class="filter-tab" data-category="' + c.id + '">' + Util.escapeHtml(c.name) + '</button>').join('');

    tabs.addEventListener('click', e => {
        if (!e.target.classList.contains('filter-tab')) return;
        tabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        renderArticles();
    });

    // Apply category from URL
    const urlCat = Router.getParam('category');
    if (urlCat) {
        const tab = tabs.querySelector('.filter-tab[data-category="' + urlCat + '"]');
        if (tab) {
            tabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        }
    }

    renderArticles();
}

function renderArticles() {
    const activeTab = document.querySelector('.filter-tab.active');
    const category = activeTab ? activeTab.dataset.category : 'all';
    const sortSelect = document.getElementById('sortSelect');
    const sortValue = sortSelect ? sortSelect.value : 'latest';

    let filtered = Store.articles;
    if (category !== 'all') {
        filtered = filtered.filter(a => a.category === category);
    }
    if (sortValue === 'oldest') {
        filtered = [...filtered].reverse();
    }

    const articlesList = document.getElementById('articlesList');
    const emptyState = document.getElementById('emptyState');
    const skeleton = document.getElementById('loadingSkeleton');

    const renderContent = () => {
        if (filtered.length === 0) {
            if (articlesList) articlesList.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
        } else {
            if (emptyState) emptyState.style.display = 'none';
            DOM.renderList(articlesList, filtered, renderArticleListCard);
        }
    };

    if (skeleton) {
        skeleton.classList.remove('hidden');
        if (articlesList) articlesList.innerHTML = '';
        if (emptyState) emptyState.style.display = 'none';
        setTimeout(() => {
            skeleton.classList.add('hidden');
            renderContent();
        }, 300);
        return;
    }

    renderContent();
}

/** Article detail page */
function initArticlePage() {
    const articleId = parseInt(Router.getParam('id'));
    if (!articleId) { Router.navigateTo(Router.PATHS.HOME); return; }

    const article = Store.articles.find(a => a.id === articleId);
    if (!article) { Router.navigateTo(Router.PATHS.HOME); return; }

    document.title = article.title + ' - 编图笔记';

    document.getElementById('articleTitle').textContent = article.title;
    document.getElementById('articleAuthor').textContent = article.author;
    document.getElementById('articleDate').textContent = Util.formatDate(article.date);
    document.getElementById('articleReadTime').textContent = article.readTime;
    document.getElementById('articleTags').innerHTML = article.tags.map(t => '<span class="tag">' + Util.escapeHtml(t) + '</span>').join('');
    document.getElementById('articleContent').innerHTML = parseMarkdown(article.content);

    generateTableOfContents(article.content);

    // Related articles
    const related = Store.articles
        .filter(a => a.category === article.category && a.id !== article.id)
        .slice(0, 3);
    DOM.render(document.getElementById('relatedArticles'), related.map(renderRelatedCard).join(''));

    // Prev/Next navigation
    const currentIndex = Store.articles.findIndex(a => a.id === articleId);
    const prevEl = document.getElementById('prevArticle');
    const nextEl = document.getElementById('nextArticle');

    if (currentIndex > 0) {
        const prev = Store.articles[currentIndex - 1];
        prevEl.href = Router.articleLink(prev);
        prevEl.querySelector('.article-nav-title').textContent = prev.title;
    } else {
        prevEl.style.visibility = 'hidden';
    }

    if (currentIndex < Store.articles.length - 1) {
        const next = Store.articles[currentIndex + 1];
        nextEl.href = Router.articleLink(next);
        nextEl.querySelector('.article-nav-title').textContent = next.title;
    } else {
        nextEl.style.visibility = 'hidden';
    }

    initReadingProgress();
    initTocHighlight();
}

/** About page */
function initAboutPage() {
    const el = id => document.getElementById(id);
    const count = el('articleCount');
    const catCount = el('categoryCount');
    const tagCount = el('tagCount');

    if (count) count.textContent = Store.articles.length;

    if (catCount) {
        const catSet = {};
        Store.articles.forEach(a => { catSet[a.category] = true; });
        catCount.textContent = Object.keys(catSet).length;
    }

    if (tagCount) {
        const tagSet = {};
        Store.articles.forEach(a => { a.tags.forEach(t => { tagSet[t] = true; }); });
        tagCount.textContent = Object.keys(tagSet).length;
    }
}

// ========================================
// 14. Global Init — App Entry Point
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    initMobileMenu();
    initBackToTop();
    initScrollReveal();
    initAmbientParallax();
    updateThemeIcons();

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

    // Keyboard shortcut: Ctrl+K / Cmd+K → Search
    document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            if (Router.isActive(Router.PATHS.SEARCH)) {
                document.getElementById('searchInput')?.focus();
            } else {
                Router.navigateTo(Router.PATHS.SEARCH);
            }
        }
    });
});
