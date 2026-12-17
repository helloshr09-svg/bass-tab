/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', '"Apple SD Gothic Neo"', '"Noto Sans KR"', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        // 빈티지 베이스의 서프 그린에서 가져온 색
        surf: { 50: '#eaf4f1', 100: '#d3e8e2', 200: '#a9d2c8', 600: '#11736a', 700: '#0c5b54', 800: '#0a4742' },
        ink: { DEFAULT: '#17211f', soft: '#51605c', faint: '#71807b' },
        line: { DEFAULT: '#dbe2df', strong: '#95a39e' },
        desk: '#edf1ef',
      },
    },
  },
  plugins: [],
}
