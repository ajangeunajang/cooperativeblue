/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // globals.css의 사이트 색 (밝은·어두운 배경에 따라 바뀜)
        paper: "rgb(var(--paper) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        "ink-invert": "rgb(var(--ink-invert) / <alpha-value>)",
      },
      fontFamily: {
        sans: ['var(--font-xanh-mono)', '"Nanum Myeongjo KR"', 'serif'],
        pretendard: ['Pretendard', 'sans-serif'],
      },
    },
  },
  plugins: [
    require("tailwind-scrollbar-hide"), // ✅ 스크롤바 숨기는 플러그인 추가
    function ({ addBase }) {
      addBase({
        '@font-face': {
          fontFamily: 'Pretendard',
          src: 'url(/fonts/PretendardVariable.woff2) format("woff2")',
          fontWeight: 'normal',
          fontStyle: 'normal',
        },
        '@font-face': {
          fontFamily: 'Inter',
          src: 'url(/fonts/Inter-VariableFont_opsz,wght.woff2) format("woff2")',
          fontWeight: 'normal',
          fontStyle: 'normal',
        },
      });
    },
  ],
};
