# MySQL 存储引擎章节设计规范

## 1. Concept & Vision

MySQL 面试题模块中"存储引擎"章节的深度优化设计。目标是把这个技术对比表格变成一个有故事性、可交互的可视化内容。整体氛围：像数据库内核工程师在白板前给你讲解 InnoDB 和 MyISAM 的"基因差异"——有深度、有对比、有洞察。

## 2. Design Language

**美学方向**：数据可视化 + 技术图解风格，参考 Stripe 仪表盘的数据展示 + 技术文档的专业感。

**色彩系统**：
- 主色：#0070F3（科技蓝）
- InnoDB 强调色：#10B981（翠绿，代表事务/可靠性）
- MyISAM 强调色：#F59E0B（琥珀，代表传统/简单）
- 差异对比色：#EF4444（红 = 不支持）、#22C55E（绿 = 支持）
- 背景：#FAFBFC
- 卡片背景：#FFFFFF

**字体**：Inter + JetBrains Mono

**动效哲学**：
- 对比表格行 hover：高亮 + 微妙放大
- 展开细节：slide-down + fade-in，300ms
- 图标：hover 时有轻微弹跳

## 3. Layout & Structure

**原章节结构**：
- Q: InnoDB vs MyISAM 区别？（表格对比）
- Q: MySQL 8.0 默认存储引擎？

**优化后结构**：
1. **引擎对比卡片**：并排的 InnoDB vs MyISAM 卡片，各有品牌色
2. **特性对比表格**：带视觉高亮的差异行
3. **"为什么 InnoDB 是默认引擎"**：重点解读
4. **快速决策流程图**：什么场景选什么引擎

## 4. Features & Interactions

**核心交互**：
- 引擎卡片点击：展开详细说明
- 对比表格行 hover：高亮差异
- 决策流程图：点击节点显示详细解释
- 特性徽章：hover 显示简要说明

**状态**：
- 默认：显示对比概览
- 展开态：显示完整分析
- 决策建议：基于场景的引擎推荐

## 5. Component Inventory

**引擎卡片 (EngineCard)**：
- 引擎名称 + 图标
- 核心特性 3-4 条
- 适用场景标签
- 展开/收起详情

**对比行 (ComparisonRow)**：
- 特性名称
- InnoDB 值（绿色背景）
- MyISAM 值（琥珀色背景）
- 差异徽章（✓/✗）

**决策节点 (DecisionNode)**：
- 场景描述
- 推荐引擎
- 点击展开原因

## 6. Technical Approach

修改现有的 mysql-interview.html 中 chapter-2 的渲染逻辑，保持其他章节不变。实现独立的 renderEngineChapter() 函数。