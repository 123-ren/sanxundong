import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],

  /** 相对路径基础，确保部署到子目录或文件协议下资源加载正常 */
  base: './',

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    target: 'es2015',
    outDir: 'dist',
    cssCodeSplit: true,        // CSS 文件拆分
    assetsInlineLimit: 10240,   // 10KB 以下图片转 base64
    sourcemap: false,           // 不生成 sourcemap
    reportCompressedSize: true,
    chunkSizeWarningLimit: 600,

    /** 去除 console.log / debugger，缩小打包体积 */
    esbuild: {
      drop: ['console', 'debugger'],
    },

    rollupOptions: {
      output: {
        manualChunks(id: string): string | null {
          // Vue 全家桶单独打包
          if (id.includes('node_modules/vue') ||
              id.includes('node_modules/pinia') ||
              id.includes('node_modules/vue-router')) {
            return 'vue-vendor'
          }
          // NaiveUI 组件库单独打包
          if (id.includes('node_modules/naive-ui')) {
            return 'naive-ui'
          }
          // ECharts 按需加载（动态 import），此处仅为构建时分块
          if (id.includes('node_modules/echarts')) {
            return 'echarts'
          }
          // html2canvas 单独打包
          if (id.includes('node_modules/html2canvas')) {
            return 'html2canvas'
          }
          return null
        },
      },
    },

    minify: 'esbuild',
  },

  server: {
    port: 5173,
    strictPort: false,
    /** 放行所有穿透域名（localtunnel / serveo / ngrok 等） */
    allowedHosts: true,
  },
})
