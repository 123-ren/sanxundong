# 🧩 当代青年生存人格测试

> **5 个维度 × 32 种人设 — 用年轻人的方式，发现你的隐藏人格面向**

纯静态前端项目，Vue 3 + TypeScript + Vite，所有数据本地计算，无需后端服务器。

---

## 目录

- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [构建部署](#构建部署)
- [SEO 配置](#seo-配置)
- [性能优化](#性能优化)
- [常见问题](#常见问题)

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| 语言 | TypeScript ~6.0 |
| 构建 | Vite 8 |
| 样式 | TailwindCSS 3 + 自定义主题变量 |
| 路由 | Vue Router 4 (lazy loading) |
| 状态 | Pinia 3 |
| UI 库 | NaiveUI 2 |
| 图表 | ECharts 6 (按需加载) |
| 图片 | html2canvas (按需加载) |
| 包管理 | npm |

---

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 3. 构建生产版本
npm run build

# 4. 预览构建产物
npm run preview
```

---

## 项目结构

```
mbti/
├── public/                       # 静态资源（不经过构建）
│   ├── favicon.svg               # 网站图标
│   ├── og-image.png              # Open Graph 分享图（1200×630）
│   └── sitemap.xml               # SEO 站点地图
├── src/
│   ├── assets/                   # 数据文件 & 静态资源
│   │   ├── questionBank.json     # 80 题题库（5 维度 × 16）
│   │   └── personalityData.json  # 32 种人格完整文案
│   ├── components/               # 公共组件
│   │   ├── NavBar.vue            # 顶部导航（毛玻璃滚动）
│   │   ├── AppFooter.vue         # 底部页脚（含免责）
│   │   ├── BaseButton.vue        # 通用按钮（4 种样式）
│   │   └── BackToTop.vue         # 回到顶部浮动按钮
│   ├── views/                    # 页面（route lazy loading）
│   │   ├── Index.vue             # 首页
│   │   ├── Test.vue              # 答题页
│   │   ├── Result.vue            # 结果页
│   │   ├── Gallery.vue           # 人格图鉴
│   │   └── Privacy.vue           # 隐私与免责
│   ├── router/index.ts           # 路由配置 + SEO 守卫
│   ├── store/testStore.ts        # Pinia 全局状态
│   ├── utils/scoreCalculator.ts  # 计分核心算法
│   ├── types/index.ts            # TypeScript 类型定义
│   ├── App.vue                   # 根组件
│   └── main.ts                   # 应用入口
├── index.html                    # HTML 入口（含 OG 标签）
├── vite.config.ts                # Vite 配置（代码分割）
├── vercel.json                   # Vercel 部署配置
├── tailwind.config.js            # TailwindCSS 主题
├── tsconfig.json                 # TypeScript 配置
└── package.json
```

---

## 构建部署

### 打包命令

```bash
npm run build
```

构建产物位于 `dist/` 目录：

```
dist/
├── index.html               # 入口页面
├── favicon.svg              # 网站图标
├── og-image.png             # OG 分享图
├── sitemap.xml              # 站点地图
└── assets/
    ├── js/                  # JS chunk 文件
    ├── css/                 # CSS chunk 文件
    └── png/ 等              # 其他静态资源
```

### 部署到 Vercel（推荐，一键部署）

1. 在 [vercel.com](https://vercel.com) 登录 GitHub 账号
2. 点击 **Add New → Project**
3. 导入本项目的 GitHub 仓库
4. Vercel 会自动识别 Vite 框架，无需手动配置
5. 点击 **Deploy**，等待约 1 分钟即完成
6. 部署完成后会自动分配 `*.vercel.app` 域名，可绑定自定义域名

> 项目根目录已包含 `vercel.json`，自动处理 SPA 路由重写和缓存策略。

### 部署到 Netlify

1. 在 [netlify.com](https://netlify.com) 登录 GitHub 账号
2. 点击 **Add new site → Import an existing project**
3. 选择本项目的 GitHub 仓库
4. 构建配置：
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. 点击 **Deploy site**

> Netlify 会自动处理 SPA 路由，无需额外配置 `_redirects` 文件。

### 部署到阿里云 OSS / 腾讯云 COS 静态托管

```bash
# 1. 构建
npm run build

# 2. 上传 dist/ 目录到 OSS/COS 存储桶
# 阿里云 OSS
ossutil cp -r dist/ oss://your-bucket-name/ --update

# 腾讯云 COS
coscli cp -r dist/ cos://your-bucket-name/ --update
```

**重要配置：**
- 存储桶需要设置为**公共读**
- 开启**静态网站托管**，索引文档设为 `index.html`
- **路由重写规则**：所有路径指向 `index.html`（SPA 需求）
  - 阿里云：在「基础设置」→「默认主页」中配置
  - 腾讯云：在「静态网站」→「托管配置」中配置

---

## SEO 配置

| 项目 | 配置位置 | 说明 |
|------|----------|------|
| 页面标题 | `src/router/index.ts` → `meta.title` | 每页独立 title，路由守卫自动更新 |
| Meta Description | `src/router/index.ts` → `meta.description` | 路由守卫同步更新 |
| Open Graph | `index.html` | og:title / og:description / og:image |
| Twitter Card | `index.html` | twitter:card / twitter:image |
| Sitemap | `public/sitemap.xml` | 5 条 URL，定期更新 |
| 关键词 | `index.html` → `<meta keywords>` | 核心搜索词覆盖 |
| 预连接 | `index.html` → `<link preconnect>` | 字体 CDN 预连接 |

**OG 分享图**：需自行生成 1200×630 的 PNG 图片放到 `public/og-image.png`。

---

## 性能优化

| 策略 | 实现 |
|------|------|
| **路由懒加载** | 所有页面 `() => import('@/views/*.vue')`，按需加载 |
| **ECharts 按需引入** | 仅在结果页通过 `await import('echarts')` 动态加载，不计入首屏 |
| **html2canvas 按需引入** | 仅在点击生成海报时通过 `await import('html2canvas')` 加载 |
| **代码分割** | `manualChunks` 将 vue-vendor / naive-ui / echarts / html2canvas 拆分为独立 chunk |
| **esbuild 压缩** | 生产环境使用 esbuild 压缩，移除 console / debugger |
| **CSS 代码分割** | 每个组件独立 CSS 文件，按需加载 |
| **资源内联** | 10KB 以下资源自动转为 base64 内联，减少请求数 |
| **缓存策略** | 静态资源设置 `Cache-Control: max-age=31536000, immutable` |

---

## 常见问题

### 1. 页面刷新后 404

**原因**：SPA 路由在静态托管上需要配置 fallback。

**解决**：
- **Vercel**：已通过 `vercel.json` 的 `rewrites` 规则处理
- **Netlify**：自动处理
- **阿里云/腾讯云**：开启静态网站托管并设置默认首页为 `index.html`

### 2. 微信/QQ 分享没有展示卡片

**原因**：微信分享缓存，或 og:image 图片地址不对。

**解决**：
- 确保 `public/og-image.png` 存在且尺寸为 1200×630
- 使用微信开发者工具的「分享调试」功能刷新缓存
- og:image 必须使用**完整 URL**（`https://` 开头）

### 3. ECharts 体积过大影响首屏

**说明**：ECharts 已被配置为动态按需加载（`await import('echarts')`），只在结果页使用。首屏不会加载 ECharts。

### 4. 移动端点击有 300ms 延迟

**已处理**：`touch-action: manipulation` 全局设置已消除点击延迟。

### 5. 构建产物过大

首次构建报告：
- `vue-vendor` chunk ≈ 200KB (gzip)
- `echarts` chunk ≈ 370KB (gzip) — 仅在结果页加载
- `naive-ui` chunk 按需自动 tree-shaking

如需进一步优化，可考虑将 ECharts 替换为轻量图表方案（如 Chart.js 或纯 CSS 雷达图）。

---

## 测试验收清单

### 功能流程

- [ ] 首页 → 点击「开始测试」→ 进入答题页
- [ ] 答题：选择选项 → 高亮 → 300ms 后自动跳转
- [ ] 进度条实时更新
- [ ] 上一题/下一题导航正常工作
- [ ] 末题 → 点击「提交结果」→ 进入结果页
- [ ] 结果页展示完整人格卡片、雷达图、所有模块
- [ ] 「生成分享海报」→ 下载海报图片
- [ ] 「复制结果文案」→ 复制到剪贴板
- [ ] 「重新测试」→ 重置状态回到答题页
- [ ] 「全部人格」→ 跳转图鉴页
- [ ] 图鉴页：搜索、维度筛选、点击查看详情
- [ ] 隐私页：完整显示 5 章节内容
- [ ] 回到顶部按钮：滚动后出现，点击回顶

### 人格匹配验证

- [ ] 所有 80 题答完 → 正确计算 5 维度得分
- [ ] 32 种人格均可正常匹配显示
- [ ] 雷达图数值与得分一致
- [ ] 好友匹配度工具正常计算

### 移动端适配

- [ ] 375px 宽（iPhone SE）布局完整
- [ ] 所有按钮可触控
- [ ] 弹窗在移动端底部滑出
- [ ] 横屏显示无布局错乱
- [ ] 滚动流畅

### 部署校验

- [ ] `npm run build` 构建成功
- [ ] `dist/` 目录结构正确
- [ ] `index.html` 含完整 meta 标签
- [ ] `sitemap.xml` 可访问验证
