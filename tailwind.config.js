/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      /** 软治愈马卡龙配色：柔紫 + 奶蓝低饱和色系 */
      colors: {
        primary: {
          50: '#f8f6ff',
          100: '#f0edff',
          200: '#e0d9ff',
          300: '#cbbdff',
          400: '#b097ff',
          500: '#9674f0', // 主色 - 柔紫
          600: '#7d59db',
          700: '#6542c2',
          800: '#4f2ea3',
          900: '#3d1e85',
        },
        blue: {
          50: '#f4f8ff',
          100: '#e8f1ff',
          200: '#d0e4ff',
          300: '#b0d2ff',
          400: '#86b9ff',
          500: '#6499f0', // 奶蓝
          600: '#4d7cdb',
          700: '#3862c2',
          800: '#264ba3',
          900: '#193785',
        },
        mint: {
          50: '#f0fcf5',
          100: '#dffaeb',
          200: '#bdf4d4',
          300: '#8febb6',
          400: '#5adc94',
          500: '#38c978', // 软薄荷
          600: '#2bad63',
          700: '#208d50',
          800: '#1a7040',
          900: '#145934',
        },
        rose: {
          50: '#fef6f8',
          100: '#fdeef2',
          200: '#fbdbe5',
          300: '#f8bfd2',
          400: '#f49ab7',
          500: '#ed7a9e', // 软粉
          600: '#d85c82',
          700: '#be4268',
          800: '#9e2d52',
          900: '#801e40',
        },
        warm: {
          50: '#fef9f4',
          100: '#fdf2e8',
          200: '#fbe3ce',
          300: '#f8cda8',
          400: '#f4b07a',
          500: '#ed9455', // 暖杏
          600: '#d87a3a',
          700: '#be6228',
          800: '#9e4d1c',
          900: '#803c14',
        },
      },
      fontFamily: {
        sans: [
          '"Inter"', '"PingFang SC"', '"Microsoft YaHei"',
          '"HarmonyOS Sans"', 'system-ui', '-apple-system', 'sans-serif',
        ],
        logo: [
          '"Inter"', '"PingFang SC"', '"Microsoft YaHei"',
          'system-ui', 'sans-serif',
        ],
      },
      /** 软阴影：低不透明度 + 大模糊半径 */
      boxShadow: {
        'soft': '0 2px 16px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.04)',
        'soft-lg': '0 4px 24px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04)',
        'soft-xl': '0 8px 32px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.04)',
        'glow': '0 0 24px rgba(150,116,240,0.12)',
        // 旧名兼容
        'card': '0 2px 16px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04)',
        'card-xl': '0 8px 32px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.04)',
      },
      /** 大圆角：无边框卡片 */
      borderRadius: {
        'card': '20px',
        'button': '14px',
      },
      /** 动效：200-300ms 轻盈过渡 */
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.25s ease-out',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
    },
  },
  plugins: [],
}
