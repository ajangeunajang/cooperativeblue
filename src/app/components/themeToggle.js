"use client";

import MagneticText from "./magneticText";

// 메뉴 Works 왼쪽의 원: 누르면 배경이 어두워지고 원 둘레에 선이 생겨 해 모양이 됨 (다시 누르면 원래대로)
// 상태는 <html data-theme="dark">에만 두고 모양·색은 모두 globals.css가 처리 (PC·모바일 버튼이 항상 같음)
// 선택은 브라우저에 저장, 새로고침 때는 layout.js의 THEME_SCRIPT가 화면이 그려지기 전에 적용
export default function ThemeToggle({ className = "" }) {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme !== "dark";
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle background color"
      className={`flex items-center justify-center focus:outline-none focus-visible:outline focus-visible:outline-1 ${className}`}
    >
      <MagneticText>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="10" cy="10" r="3.5" />
          <g className="sun-rays">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <line key={angle} x1="10" y1="4.75" x2="10" y2="2.75" transform={`rotate(${angle} 10 10)`} />
            ))}
          </g>
        </svg>
      </MagneticText>
    </button>
  );
}
