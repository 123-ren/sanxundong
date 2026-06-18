# 🌍 Vercel 全球部署教程（免费）

## 前提条件
- GitHub / GitLab / Bitbucket 账号（任意一个）
- 项目已推送至 Git 仓库

---

## 一键部署（推荐）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

点击上方按钮 → 导入 Git 仓库 → 系统自动识别为 Vite 项目 → 点击 Deploy

---

## 手动部署步骤

### 1. 注册登录
访问 https://vercel.com ，使用 GitHub/GitLab 账号登录。

### 2. 导入项目
- 点击 **Add New → Project**
- 选择你的 Git 仓库（或 Import Third-Party Git Repository）
- 如尚未推送，先在本地执行：
  ```bash
  git init
  git add .
  git commit -m "init"
  git remote add origin https://github.com/你的用户名/仓库名.git
  git push -u origin main
  ```

### 3. 配置项目
- **Framework Preset**: Vite（系统会自动检测）
- **Root Directory**: `./`（默认）
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Node Version**: 18+（默认即可）

### 4. 环境变量
本项目无后端，无需设置任何环境变量。

### 5. 部署
点击 **Deploy**，等待 1-2 分钟。

### 6. 完成
部署成功后，Vercel 会分配一个 `*.vercel.app` 域名，可直接访问。
可在项目 Settings → Domains 中绑定自定义域名。

---

## 后续更新

推送代码到 Git 仓库的主分支后，Vercel 会自动重新部署。

```bash
git add .
git commit -m "更新内容"
git push
```

---

## 常用命令

```bash
# 本地构建测试
npm run build
npm run preview    # 本地预览生产构建
```

---

## 注意
- 本项目使用 **哈希路由**（`#/`），部署后无需配置 Rewrites 规则
- Vercel 免费版每月 100GB 带宽，足够个人项目使用
- 如需域名绑定，在 Vercel 项目 Settings → Domains 中添加即可
