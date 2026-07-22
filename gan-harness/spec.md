# 编图笔记 — Bug Fix Spec

## Brief

现在排版全乱了，文章也显示不全。修复导致页面布局崩溃和文章内容不显示的Bug。

当前问题：
- 页面排版完全混乱
- 文章内容无法正常显示
- 所有页面功能异常

## Root Cause Analysis

### Critical Bug: Corrupted JS variable name
`main.js` line 374: `loadingSkeleton` 被错误替换为 `loadingSkelet on`（变量名中出现空格），导致JavaScript语法错误，整个main.js无法解析执行。这导致：
- 文章列表不渲染（依赖JS动态加载）
- 主题切换失效
- 移动端菜单失效
- 滚动效果失效
- 所有交互功能失效

### Reveal Animation Timing Issue
`initScrollReveal()` 在页面内容填充之前运行，导致动态加载的内容保持 `opacity: 0` 状态（被 `.js .reveal-stagger > *` CSS规则隐藏）。

## Key Pages to Verify

| Page | Must Work |
|------|-----------|
| `index.html` | Hero, latest articles, categories all visible and properly laid out |
| `pages/articles.html` | Article list renders with filter tabs functional |
| `pages/article.html` | Article content fully rendered with TOC sidebar |
| `pages/search.html` | Search box functional, hot tags display, empty state works |
| `pages/about.html` | About sections all render correctly |
| `pages/short-url.html` | Status bar, form cards all display correctly |
| `css/style.css` | No layout-breaking CSS issues |
| `js/main.js` | All JS functions work correctly |

## Fixes Applied

1. **CRITICAL**: Fixed corrupted `loadingSkelet on` → `loadingSkeleton` in main.js (5 occurrences)
2. **Reveal timing**: Added `refreshRevealContainers()` calls after dynamic content loads in:
   - `initHomePage()` — after articles grid and categories grid population
   - `renderArticles()` — after article list rendering (both skeleton and direct paths)
   - `displaySearchResults()` — after search results rendering

## Non-Negotiables

- Must remain readable (knowledge base first, art gallery second)
- Must support dark/light mode
- Must be responsive (mobile, tablet, desktop)
- Must use vanilla HTML/CSS/JS (no build tooling)
- Performance matters (no heavy frameworks)
- All existing creative design elements must be preserved
