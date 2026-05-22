# AI Hot Clone

AI 资讯聚合静态站点，复刻 [aihot.virxact.com](https://aihot.virxact.com/) 的设计风格。

## 特性

- 🌙 深色/浅色/跟随系统三档主题切换
- ✦ 精选与全部动态两种浏览模式
- 🏷️ 分类筛选（模型/产品/行业/论文/技巧）
- 🔍 前端实时搜索（标题 + 摘要关键词匹配）
- 📰 AI 日报（Markdown 渲染）
- 👀 已读置灰（localStorage 持久化）
- 📱 响应式设计（手机端汉堡菜单）

## 技术栈

- 纯静态：HTML + CSS + Vanilla JavaScript
- 主题系统：CSS 变量 + `[data-theme]` 属性
- Markdown 渲染：[marked.js](https://marked.js.org/)（CDN 引入）
- 路由：Hash Router（`#selected`, `#all`, `#daily`, `#about`）
- 零后端依赖，数据来自 `data/` 目录的 JSON 文件

## 本地运行

直接在浏览器中打开 `index.html`，或使用任意静态服务器：

```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .

# 然后访问 http://localhost:8080
```

## 部署到 GitHub Pages

1. 将代码推送到 GitHub 仓库
2. 进入 Settings → Pages
3. Source 选择 `main` 分支，目录选 `/ (root)`
4. 保存后等待部署完成

## 数据更新

编辑 `data/` 目录下的文件：

- `items.json` — 资讯条目列表
- `dailies.json` — 日报索引
- `daily_YYYYMMDD.md` — 各期日报正文

### 数据格式

```json
{
  "id": "item_001",
  "title": "标题",
  "title_en": "English Title",
  "url": "https://...",
  "source": "来源",
  "publishedAt": "2026-05-22T08:30:00Z",
  "summary": "摘要...",
  "category": "ai-models",
  "selected": true
}
```

### 分类映射

| category | 显示标签 |
|----------|---------|
| `ai-models` | 模型 |
| `ai-products` | 产品 |
| `industry` | 行业 |
| `paper` | 论文 |
| `tip` | 技巧 |

## 目录结构

```
aihot-clone/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式（CSS 变量驱动主题）
├── js/
│   ├── app.js          # 主逻辑（路由、渲染、筛选、搜索）
│   └── theme.js        # 主题切换模块
├── data/
│   ├── items.json      # 资讯条目数据
│   ├── dailies.json    # 日报索引
│   ├── daily_20260522.md
│   ├── daily_20260521.md
│   └── daily_20260520.md
└── README.md
```

## License

MIT
