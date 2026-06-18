/**
 * Vue Router 路由配置（哈希模式）
 *
 * 路由表：
 * - /        首页 Index
 * - /test    答题页 Test
 * - /result  结果页 Result
 * - /gallery 人格图鉴 Gallery
 * - /privacy 隐私协议 Privacy
 *
 * 哈希模式（createWebHashHistory）：
 * 路由以 #/ 开头，兼容静态部署（Vercel / Gitee Pages / 文件协议），
 * 彻底解决部署后页面刷新 404 的问题，无需服务端重写规则。
 *
 * 路由守卫：自动根据 meta.title 更新页面 <title>
 */

import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Index',
    component: () => import('@/views/Index.vue'),
    meta: {
      title: '当代青年生存人格测试 - 32型人格解锁你的隐藏人设',
      description: '80道场景化题目，5个维度，解锁32种专属青年人格人设。纯本地计分，不收集隐私，一键生成分享海报。',
    },
  },
  {
    path: '/test',
    name: 'Test',
    component: () => import('@/views/Test.vue'),
    meta: {
      title: '答题中 - 当代青年生存人格测试',
      description: '80道场景化选择题，探索你的5维人格画像。',
    },
  },
  {
    path: '/result',
    name: 'Result',
    component: () => import('@/views/Result.vue'),
    meta: {
      title: '测试结果 - 当代青年生存人格测试',
      description: '查看你的32型人格测试结果，生成专属分享海报。',
    },
  },
  {
    path: '/gallery',
    name: 'Gallery',
    component: () => import('@/views/Gallery.vue'),
    meta: {
      title: '人格图鉴 - 当代青年生存人格测试',
      description: '浏览全部32种人格类型，了解每种人设的详细解析。',
    },
  },
  {
    path: '/privacy',
    name: 'Privacy',
    component: () => import('@/views/Privacy.vue'),
    meta: {
      title: '隐私与免责 - 当代青年生存人格测试',
      description: '隐私保护说明与免责声明。',
    },
  },
  // 未匹配路由 -> 重定向首页
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  // 哈希模式：URL 形如 https://domain.com/#/test
  // 部署到任何静态平台都不会 404，无需服务端配置
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

/* ===== 路由守卫：动态更新页面标题与 meta description ===== */
router.beforeEach((to) => {
  const title = to.meta?.title as string ?? '当代青年生存人格测试'
  const desc = to.meta?.description as string ?? ''

  document.title = title

  // 更新 og:title
  let ogTitle = document.querySelector('meta[property="og:title"]')
  if (!ogTitle) {
    ogTitle = document.createElement('meta')
    ogTitle.setAttribute('property', 'og:title')
    document.head.appendChild(ogTitle)
  }
  ogTitle.setAttribute('content', title)

  // 更新 description
  if (desc) {
    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.setAttribute('name', 'description')
      document.head.appendChild(metaDesc)
    }
    metaDesc.setAttribute('content', desc)

    let ogDesc = document.querySelector('meta[property="og:description"]')
    if (!ogDesc) {
      ogDesc = document.createElement('meta')
      ogDesc.setAttribute('property', 'og:description')
      document.head.appendChild(ogDesc)
    }
    ogDesc.setAttribute('content', desc)
  }

  // 更新 theme-color（使用新主色）
  let themeMeta = document.querySelector('meta[name="theme-color"]')
  if (!themeMeta) {
    themeMeta = document.createElement('meta')
    themeMeta.setAttribute('name', 'theme-color')
    document.head.appendChild(themeMeta)
  }
  themeMeta.setAttribute('content', '#9674f0')
})

export default router
