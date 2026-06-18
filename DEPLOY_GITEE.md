# 🇨🇳 Gitee Pages 国内部署教程（免费）

## 前提条件
- Gitee（码云）账号
- 项目已推送至 Gitee 仓库

---

## 步骤

### 1. 创建仓库
访问 https://gitee.com → 新建仓库 → 仓库名称如 `mbti-test`

### 2. 推送代码
```bash
# 在项目目录执行
git init
git add .
git commit -m "init"
git remote add gitee https://gitee.com/你的用户名/mbti-test.git
git push -u gitee master
```

### 3. 开启 Pages 服务
- 进入仓库页面 → **服务** → **Gitee Pages**
- 部署分支：选择 `master`（或 `main`）
- 部署目录：`dist`（因为构建输出在 dist 文件夹）
- **勾选「强制 HTTPS」**
- 点击「启动」

### 4. 配置构建（CI/CD 可选）
在仓库 **Settings → WebHooks** 中，或使用 Gitee Go 自动化构建。

**手动构建流程（每次更新后执行）：**
```bash
npm run build          # 构建到 dist/
git add .
git commit -m "update"
git push
```
然后回到 Gitee Pages 页面，点击 **「更新」** 按钮重新部署。

---

## 自动部署（使用 Gitee Go）

1. 进入仓库 → **服务 → Gitee Go**
2. 创建流水线，选择 Node.js 模板
3. 添加构建步骤：
   ```yaml
   build:
     script:
       - npm install
       - npm run build
     artifacts:
       paths:
         - dist/
   ```
4. 添加部署步骤：选择 Gitee Pages 部署，目录为 `dist`

---

## 自定义域名

Gitee Pages 免费版支持绑定自定义域名（需备案）：
- 仓库 Pages 设置 → **自定义域名**
- 在域名 DNS 中添加 CNAME 记录指向 `你的用户名.gitee.io`

---

## 注意

### 哈希路由
本项目使用 `createWebHashHistory`（`#/` 路由）：
- ✅ Gitee Pages 直接支持
- ✅ 刷新页面不 404
- ✅ 无需服务端配置
- ❌ URL 中会带 `#/`，但不影响功能

### 域名备案
Gitee Pages 免费版不支持未备案域名访问，但 Gitee 提供的 `gitee.io` 子域名可直接使用。

### 带宽限制
Gitee Pages 免费版有带宽限制（每日约 10-20GB），个人使用足够。
