# 编图笔记 - 静态网站

基于产品需求文档 (PRD) 开发的静态网站。

## 项目结构

```
btbj/
├── index.html              # 首页
├── favicon.svg             # 站点图标
├── css/
│   └── style.css           # 样式表
├── js/
│   ├── data.js             # 示例数据
│   └── main.js             # 主逻辑
├── pages/
│   ├── articles.html       # 文章列表页
│   ├── article.html        # 文章详情页
│   ├── search.html         # 搜索页
│   ├── short-url.html      # 短链服务
│   └── about.html          # 关于页面
├── articles/
│   ├── go.html             # Go 语言笔记
│   ├── swoole.html         # Swoole 笔记
│   ├── mysql.html          # MySQL 笔记
│   ├── redis.html          # Redis 笔记
│   ├── network.html        # 计算机网络笔记
│   ├── concurrency.html    # 并发编程笔记
│   ├── docker.html         # Docker 笔记
│   ├── rabbitmq.html       # RabbitMQ 笔记
│   └── k8s.html            # K8s 笔记
└── README.md               # 项目说明
```

## 功能特性

- 响应式设计（移动端/平板/桌面）
- 文章分类浏览
- 关键词搜索
- Markdown 内容渲染
- 首次访问引导
- 骨架屏加载状态
- 目录导航

## 快速开始

### 本地预览

直接在浏览器中打开 `index.html`

或使用静态服务器：

```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .

# PHP
php -S localhost:8080
```

访问 http://localhost:8080

### 部署

本项目为纯静态网站，可直接部署到：

- GitHub Pages
- Vercel
- Netlify
- 阿里云 OSS
- 腾讯云 COS
- 任何静态文件托管服务

## 页面说明

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `index.html` | Hero区、最新文章、热门分类、关于作者 |
| 文章列表 | `pages/articles.html` | 分类筛选、排序选项、文章卡片列表 |
| 文章详情 | `pages/article.html` | 完整文章内容、目录导航、相关文章 |
| 搜索页 | `pages/search.html` | 关键词搜索、热门搜索标签 |
| 短链服务 | `pages/short-url.html` | 短链接生成工具 |
| 关于页 | `pages/about.html` | 个人介绍、技术栈、联系方式 |
| 文章内容 | `articles/*.html` | 各技术主题的详细笔记 |

## 自定义

### 添加文章

在 `js/data.js` 的 `articles` 数组中添加新文章：

**纯文本文章（在 `pages/article.html` 渲染）：**

```javascript
{
    id: 9,
    title: '新文章标题',
    excerpt: '文章摘要...',
    content: `文章内容，支持 Markdown 格式...`,
    category: 'frontend',
    categoryName: '前端开发',
    tags: ['标签1', '标签2'],
    author: '编图笔记',
    date: '2026-05-15',
    readTime: '5 分钟',
    views: 100
}
```

**独立 HTML 文章（放在 `articles/` 目录）：**

```javascript
{
    id: 9,
    title: '新文章标题',
    excerpt: '文章摘要...',
    category: 'frontend',
    categoryName: '前端开发',
    tags: ['标签1', '标签2'],
    author: '编图笔记',
    date: '2026-05-15',
    readTime: '5 分钟',
    isVisual: true,
    visualPath: 'articles/new-article.html'
}
```

### 添加分类

在 `js/data.js` 的 `categories` 数组中添加新分类：

```javascript
{
    id: 'new-category',
    name: '新分类',
    icon: '📦',
    count: 0
}
```

## 技术栈

- HTML5 语义化标签
- CSS3（Flexbox、Grid、变量、媒体查询）
- 原生 JavaScript ES6+
- Markdown 解析（简化版）

## 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 许可证

MIT License
