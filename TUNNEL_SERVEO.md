# 🌐 Serveo 内网穿透临时分享（无需安装）

> 比 localtunnel 更简单的替代方案——**无需安装任何工具**，纯 SSH 隧道。

---

## 使用方法

### 1. 正常启动项目
```bash
npm run dev
```
确保终端显示 `http://localhost:5173` 可正常访问。

### 2. **新开终端**，执行一行命令
```bash
ssh -o StrictHostKeyChecking=no -R 80:localhost:5173 serveo.net
```

### 3. 生成公网链接
终端会输出类似：
```
Forwarding HTTP traffic from https://xxxx.serveo.net
```
把 `https://xxxx.serveo.net` 链接发给你朋友即可访问。

### 4. 指定自定义子域名（可选）
```bash
ssh -o StrictHostKeyChecking=no -R 80:localhost:5173 your-name@serveo.net
```
会生成 `https://your-name.serveo.net`

---

## 与 localtunnel 对比

| 特性 | Serveo | localtunnel |
|------|--------|-------------|
| 安装 | **无需安装**，纯 SSH | `npm i -g localtunnel` |
| 命令 | `ssh -R ... serveo.net` | `lt --port 5173` |
| 自定义域名 | 免费，改前缀名 | 免费，--subdomain |
| 稳定性 | 较好 | 偶尔掉线 |
| 依赖 | 系统自带 ssh | 需 Node.js |

---

## 注意事项

- ⏱️ **临时性**：关闭终端或电脑休眠后链接失效
- 🔒 **隐私**：数据经过 Serveo 服务器转发，仅适合开发测试
- 🖼️ **速度**：图片加载可能较慢（免费隧道带宽有限）
- 🖱️ **首次访问**：直接打开链接即可，无需确认页面
- ❌ **Windows 用户**：如果系统没有 ssh 命令，可用 localtunnel 替代

## 替代方案

```bash
# localtunnel（需全局安装）
npm install -g localtunnel
lt --port 5173

# 或指定自定义子域名
lt --port 5173 --subdomain my-mbti-test
```
