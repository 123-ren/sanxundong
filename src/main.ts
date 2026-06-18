/**
 * 应用入口
 *
 * 初始化：Vue + Pinia + Vue Router + NaiveUI
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'

// NaiveUI（按需自动引入，无需全局注册组件）
// 需要先安装 @vicons/ionicons5 但非强制，此处不全局导入样式
import naive from 'naive-ui'

import App from './App.vue'
import router from './router'

// 全局样式（含 TailwindCSS 指令）
import './style.css'

const app = createApp(App)

// 状态管理
const pinia = createPinia()
app.use(pinia)

// 路由
app.use(router)

// NaiveUI 组件库（提供消息通知等能力）
app.use(naive)

app.mount('#app')
