# 🐛 上线常见 bug 排查清单

## 构建阶段

### Q: `npm run build` 报错
| 错误信息 | 解决方案 |
|---------|----------|
| `Cannot find module 'esbuild'` | `npm install -D esbuild` |
| `Module not found: Error: Can't resolve 'xxx'` | `npm install` 检查依赖是否完整 |
| `TypeScript error TS2322` | 检查类型定义，运行 `npx vue-tsc --noEmit` 定位 |
| `[vite:vue] Failed to resolve component` | 检查 import 路径是否以 `@/` 开头 |
| `Build failed with 1 error` | 看错误详情，一般是导入路径或语法问题 |

### Q: 构建成功但页面空白
1. 按 F12 打开控制台看是否有报错
2. 检查 `index.html` 中 `<script>` 的 `src` 路径——使用 `base: './'` 应写为 `./src/main.ts`
3. 检查路由模式——**哈希模式**（`#/`）部署最保险

---

## 部署阶段

### Q: Vercel 部署后页面 404
- ✅ 本项目已使用哈希路由（`#/`），不会出现此问题
- ❌ 如果使用 `createWebHistory`，需在 vercel.json 配置 `rewrites`

### Q: Gitee Pages 部署后样式丢失
- 确保 `vite.config.ts` 中 `base: './'`
- 构建后检查 `dist/` 目录中 `index.html` 的资源路径是否为相对路径（`./assets/xxx.js`）
- Gitee Pages 部署目录选择 `dist/`

### Q: 部署后图片/图标不显示
- `favicon.svg` 放在 `public/` 目录，构建后会自动复制到 `dist/`
- `index.html` 中引用使用 `./favicon.svg`（相对路径）
- OG Image 同理：`./og-image.png`

---

## 运行阶段

### Q: 页面切换后空白
- 检查 Vue Router 的 `:key="$route.path"` 是否设置
- 检查 `<router-view>` 是否正确渲染
- 升级 Vue Router 到最新版：`npm install vue-router@latest`

### Q: 结果页「闪一下就没了」
- 已添加模块级缓存 `lastResultCache` 兜底
- 检查 `store.calculateResult()` 是否在路由跳转前调用
- 检查 `Test.vue` 中 `startAutoAdvance()` 是否正确执行

### Q: 头像点击不旋转
- 确认 `PersonalityAvatar` 组件的 `interactive` prop 默认为 `true`
- 检查 SVG 的 `@click` 事件绑定

### Q: 海报生成失败
- 检查浏览器控制台是否有跨域错误
- `html2canvas` 不支持跨域图片，确保所有资源同源
- 在某些浏览器（FireFox）中需要用户交互授权才能触发下载

### Q: 雷达图不显示
- ECharts 是动态导入的，检查网络请求是否加载了 `echarts` chunk
- 确保 `initRadar()` 在 DOM 渲染完成后调用（`nextTick`）

---

## 浏览器兼容

| 问题 | 说明 |
|------|------|
| iOS Safari 底部被遮挡 | `env(safe-area-inset-bottom)` 已处理 |
| Android Chrome 圆角溢出 | `overflow-hidden` 已处理 |
| 微信内置浏览器 | 部分 CSS 特性不支持（backdrop-filter），已用 fallback |
| 旧版 Edge / IE | 不支持，本项目仅面向现代浏览器 |

---

## 性能优化

### 构建体积过大
- `echarts` 和 `html2canvas` 已通过 `manualChunks` 拆包
- 构建时自动 `drop: ['console', 'debugger']`
- 后续可按需引入 ECharts 组件（当前为全量引入）

### 首屏加载慢
- 路由懒加载（`() => import()`）已配置
- 可考虑在 `index.html` 添加 `preload` 提示（已配置 preconnect）
- 关键 CSS 已内联在 `index.html` 中防止 FOUC

---

## 快速诊断命令

```bash
# 1. 类型检查
npx vue-tsc --noEmit

# 2. 构建测试
npm run build

# 3. 本地预览构建结果
npm run preview

# 4. 检查构建产物
ls -la dist/
cat dist/index.html | head -20

# 5. 依赖完整性检查
npm ls --depth=0
```
