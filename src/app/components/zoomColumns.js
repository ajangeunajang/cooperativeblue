"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMagneticItems } from "./magneticItems";

// Works 썸네일 목록: 핀치(두 손가락 벌리기·오므리기)로 칼럼 수를 바꿈
// 벌리면 칼럼이 줄어 썸네일이 커지고, 오므리면 칼럼이 늘어 작아짐
// PC: 트랙패드 핀치(또는 Ctrl + 휠) 2~6칼럼 / 모바일: 두 손가락 핀치 1~3칼럼
// 처음엔 화면 폭에 따른 기본 칼럼(className), 한 번 바꾸면 그 수를 기억(sessionStorage) → 상세를 보고 와도 그대로
// ⌘ + / ⌘ − 키보드 확대는 브라우저 확대 그대로 둠

const KEY = "works-columns";
const isMobile = () => window.innerWidth < 768;
const range = () => (isMobile() ? [1, 3] : [2, 6]);
const clamp = (n) => {
  const [min, max] = range();
  return Math.min(max, Math.max(min, n));
};
// 지금 칼럼 수: 고른 값이 없으면 화면 폭 기본값(모바일 2, 태블릿 3, 데스크톱 4)
const defaultColumns = () => (isMobile() ? 2 : window.innerWidth < 1024 ? 3 : 4);
// 칼럼이 많아지면 칼럼 사이 간격도 좁힘 (데스크톱 기본 128px)
const gapFor = (cols) => (isMobile() ? 40 : window.innerWidth < 1024 ? 40 : cols >= 6 ? 48 : cols === 5 ? 80 : 128);

export default function ZoomColumns({ className = "", children }) {
  const ref = useRef(null);
  useMagneticItems(ref);
  const [cols, setCols] = useState(null); // null: 기본(className의 칼럼)
  const before = useRef(null); // 칼럼이 바뀌기 직전 각 썸네일 위치 (부드럽게 옮기기용)

  // 기억해 둔 칼럼 수 불러오기 (모바일/PC 따로)
  useEffect(() => {
    const saved = Number(sessionStorage.getItem(`${KEY}-${isMobile() ? "m" : "d"}`));
    if (saved) setCols(clamp(saved));
  }, []);

  // 칼럼을 한 칸 바꿈: step -1 = 썸네일 크게, +1 = 작게
  const stepRef = useRef(null);
  stepRef.current = (step) => {
    const current = cols ?? defaultColumns();
    const next = clamp(current + step);
    if (next === current) return;
    before.current = [...ref.current.children].map((li) => li.getBoundingClientRect());
    sessionStorage.setItem(`${KEY}-${isMobile() ? "m" : "d"}`, String(next));
    setCols(next);
  };

  // 칼럼이 바뀌면 각 썸네일이 예전 자리·크기에서 새 자리로 부드럽게 옮겨 감
  useLayoutEffect(() => {
    const first = before.current;
    before.current = null;
    if (!first) return;
    [...ref.current.children].forEach((li, i) => {
      const a = first[i];
      const b = li.getBoundingClientRect();
      if (!a || !b.width || (b.bottom < 0 && a.bottom < 0) || (b.top > innerHeight && a.top > innerHeight)) return;
      li.style.transition = "none";
      li.style.transformOrigin = "top left";
      li.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`;
      void li.offsetWidth;
      li.style.transition = "transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)";
      li.style.transform = "";
    });
  }, [cols]);

  useEffect(() => {
    const el = ref.current;
    const main = el.closest("main") ?? el;
    const step = (s) => stepRef.current(s);
    const inside = (e) => main.contains(e.target);

    // PC 트랙패드 핀치(Chrome·Firefox·Edge) / Ctrl + 휠: 페이지 확대 대신 칼럼
    let acc = 0;
    let idle;
    const onWheel = (e) => {
      if (!e.ctrlKey || !inside(e)) return;
      e.preventDefault();
      acc += e.deltaY;
      clearTimeout(idle);
      idle = setTimeout(() => (acc = 0), 300);
      if (Math.abs(acc) >= 40) {
        step(acc < 0 ? -1 : 1); // 벌리기(deltaY < 0) → 크게
        acc = 0;
      }
    };

    // Safari 트랙패드 핀치
    let base = 1;
    const onGestureStart = (e) => {
      if (!inside(e)) return;
      e.preventDefault();
      base = 1;
    };
    const onGestureChange = (e) => {
      if (!inside(e)) return;
      e.preventDefault();
      if (e.scale / base > 1.25) {
        step(-1);
        base = e.scale;
      } else if (e.scale / base < 0.8) {
        step(1);
        base = e.scale;
      }
    };

    // 모바일 두 손가락 핀치
    let startDist = 0;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e) => {
      if (e.touches.length === 2 && inside(e)) startDist = dist(e.touches);
    };
    const onTouchMove = (e) => {
      if (e.touches.length !== 2 || !startDist) return;
      e.preventDefault(); // 화면 확대 대신 칼럼
      const ratio = dist(e.touches) / startDist;
      if (ratio > 1.3) {
        step(-1);
        startDist = dist(e.touches);
      } else if (ratio < 0.75) {
        step(1);
        startDist = dist(e.touches);
      }
    };
    const onTouchEnd = (e) => {
      if (e.touches.length < 2) startDist = 0;
    };

    // 화면 폭이 바뀌면 범위 안으로 (모바일 ↔ PC 기억값 따로)
    const onResize = () => {
      const saved = Number(sessionStorage.getItem(`${KEY}-${isMobile() ? "m" : "d"}`));
      setCols(saved ? clamp(saved) : null);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("gesturestart", onGestureStart, { passive: false });
    window.addEventListener("gesturechange", onGestureChange, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(idle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("gesturestart", onGestureStart);
      window.removeEventListener("gesturechange", onGestureChange);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <ul ref={ref} className={className} style={cols ? { columnCount: cols, columnGap: gapFor(cols) } : undefined}>
      {children}
    </ul>
  );
}
