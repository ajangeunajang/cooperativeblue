"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMagneticItems } from "./magneticItems";

// Works 썸네일 목록: 핀치(두 손가락 벌리기·오므리기)로 칼럼 수를 바꿈
// 핀치하는 동안 목록이 손가락을 바로 따라 커지고 작아지다가, 놓으면 가까운 칼럼 수로 맞춰짐 (손가락 아래 썸네일은 제자리에)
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

// 다음 칼럼 크기까지 이만큼(0~1) 가면, 놓았을 때 넘어감 (작을수록 살짝만 핀치해도 바뀜)
const COMMIT = 0.25;
const SETTLE = "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)"; // 놓은 뒤 자리 잡는 움직임

export default function ZoomColumns({ className = "", children }) {
  const ref = useRef(null);
  useMagneticItems(ref);
  const [cols, setCols] = useState(null); // null: 기본(className의 칼럼)
  const before = useRef(null); // 칼럼이 바뀌기 직전 각 썸네일 위치와 기준 썸네일 (부드럽게 옮기기용)

  // 기억해 둔 칼럼 수 불러오기 (모바일/PC 따로)
  useEffect(() => {
    const saved = Number(sessionStorage.getItem(`${KEY}-${isMobile() ? "m" : "d"}`));
    if (saved) setCols(clamp(saved));
  }, []);

  // 핀치 동작들이 항상 지금 칼럼 수를 보게
  const colsRef = useRef(null);
  colsRef.current = cols;

  // 칼럼이 바뀌면 각 썸네일이 예전 자리·크기에서 새 자리로 부드럽게 옮겨 감
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from) return;
    const items = [...ref.current.children];
    // 손가락(커서) 아래 있던 썸네일이 화면에서 같은 높이에 있도록 스크롤을 맞춤
    const anchor = items[from.anchor];
    if (anchor) {
      const a = from.rects[from.anchor];
      const b = anchor.getBoundingClientRect();
      window.scrollBy({ top: b.top + b.height / 2 - (a.top + a.height / 2), behavior: "instant" });
    }
    // 위치를 한꺼번에 재고 한꺼번에 옮김 (하나씩 번갈아 하면 매번 배치를 다시 계산해 느려짐)
    const moves = items
      .map((li, i) => ({ li, a: from.rects[i], b: li.getBoundingClientRect() }))
      .filter(({ a, b }) => a && b.width && !(b.bottom < 0 && a.bottom < 0) && !(b.top > innerHeight && a.top > innerHeight));
    moves.forEach(({ li, a, b }) => {
      li.style.transition = "none";
      li.style.transformOrigin = "top left";
      li.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`;
    });
    void ref.current.offsetWidth;
    moves.forEach(({ li }) => {
      li.style.transition = SETTLE;
      li.style.transform = "";
    });
  }, [cols]);

  useEffect(() => {
    const el = ref.current;
    const main = el.closest("main") ?? el;
    const inside = (e) => main.contains(e.target);
    const columns = () => colsRef.current ?? defaultColumns();

    // 칼럼 수가 n일 때 지금보다 몇 배로 보이는지
    const ratioFor = (n) => {
      const width = (c) => (el.offsetWidth - gapFor(c) * (c - 1)) / c;
      return width(n) / width(columns());
    };

    let pinch = null; // 핀치하는 동안: { scale, min, max, anchor }
    let frame = 0;

    const begin = (x, y) => {
      el.style.transition = "none";
      el.style.transform = "";
      const box = el.getBoundingClientRect();
      const [least, most] = range();
      const items = [...el.children];
      // 손가락 가운데에서 가장 가까운 썸네일
      const distances = items.map((li) => {
        const r = li.getBoundingClientRect();
        return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      });
      pinch = {
        scale: 1,
        max: ratioFor(least),
        min: ratioFor(most),
        anchor: distances.indexOf(Math.min(...distances)),
      };
      el.style.transformOrigin = `${x - box.left}px ${y - box.top}px`;
      el.style.willChange = "transform";
      // 옮기는 동안에도 Multiply 사진이 배경색과 섞이게
      el.style.backgroundColor = "rgb(var(--paper))";
    };

    // 손가락을 따라 목록 전체를 확대·축소 (화면을 그리기 직전에 한 번만)
    const follow = (scale) => {
      pinch.scale = scale;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pinch) return;
        const { scale: s, min, max } = pinch;
        // 더 바꿀 칼럼이 없으면 고무줄처럼 조금만 늘어남
        const shown = s > max ? max * (s / max) ** 0.25 : s < min ? min * (s / min) ** 0.25 : s;
        el.style.transform = `scale(${shown})`;
      });
    };

    const clear = () => {
      el.style.transition = "";
      el.style.transform = "";
      el.style.willChange = "";
      el.style.backgroundColor = "";
    };

    const changeTo = (n, anchor) => {
      before.current = { rects: [...el.children].map((li) => li.getBoundingClientRect()), anchor };
      clear();
      sessionStorage.setItem(`${KEY}-${isMobile() ? "m" : "d"}`, String(n));
      setCols(n);
    };

    // 놓으면 가까운 칼럼 수로
    const finish = () => {
      if (!pinch) return;
      cancelAnimationFrame(frame);
      frame = 0;
      const { scale, anchor } = pinch;
      pinch = null;
      const current = columns();
      const dir = scale > 1 ? -1 : 1; // 벌리면 칼럼이 줄어 크게
      let next = current;
      // 한 칸씩, 다음 크기까지 COMMIT만큼 갔으면 넘어감 (비율이라 log로 비교)
      while (clamp(next + dir) !== next) {
        const from = Math.log(ratioFor(next));
        const to = Math.log(ratioFor(next + dir));
        if ((Math.log(scale) - from) / (to - from) < COMMIT) break;
        next += dir;
      }
      if (next !== current) return changeTo(next, anchor);
      // 그대로면 원래 크기로 돌아감
      el.style.transition = SETTLE;
      el.style.transform = "scale(1)";
      setTimeout(() => !pinch && clear(), 320);
    };

    // PC 트랙패드 핀치(Chrome·Firefox·Edge) / Ctrl + 휠: 페이지 확대 대신 칼럼
    let idle;
    let lastStep = 0;
    const onWheel = (e) => {
      if (!e.ctrlKey || !inside(e)) return;
      e.preventDefault();
      // 마우스 휠은 한 칸씩 크게 움직이므로 바로 한 칼럼
      if (!pinch && Math.abs(e.deltaY) >= 50) {
        if (e.timeStamp - lastStep < 150) return;
        lastStep = e.timeStamp;
        begin(e.clientX, e.clientY);
        const n = clamp(columns() + (e.deltaY < 0 ? -1 : 1));
        const { anchor } = pinch;
        pinch = null;
        return n === columns() ? clear() : changeTo(n, anchor);
      }
      if (!pinch) begin(e.clientX, e.clientY);
      follow(pinch.scale * Math.exp(-e.deltaY / 100));
      // 트랙패드는 손을 뗀 신호가 없어서, 잠깐 멈추면 놓은 것으로 봄
      clearTimeout(idle);
      idle = setTimeout(finish, 120);
    };

    // Safari 트랙패드 핀치 (아이폰에서도 오지만 거기선 아래 터치가 처리)
    let touching = false;
    const onGestureStart = (e) => {
      if (!inside(e)) return;
      e.preventDefault();
      if (!touching) begin(e.clientX, e.clientY);
    };
    const onGestureChange = (e) => {
      if (!inside(e)) return;
      e.preventDefault();
      if (!touching && pinch) follow(e.scale);
    };
    const onGestureEnd = () => !touching && finish();

    // 모바일 두 손가락 핀치
    let startDist = 0;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e) => {
      touching = true;
      if (e.touches.length !== 2 || !inside(e)) return;
      const [a, b] = e.touches;
      startDist = dist(e.touches) || 1;
      begin((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    };
    const onTouchMove = (e) => {
      if (e.touches.length !== 2 || !startDist || !pinch) return;
      if (e.cancelable) e.preventDefault(); // 화면 확대 대신 칼럼
      follow(dist(e.touches) / startDist);
    };
    const onTouchEnd = (e) => {
      if (e.touches.length === 0) touching = false;
      if (e.touches.length >= 2 || !startDist) return;
      startDist = 0;
      finish();
    };

    // 화면 폭이 바뀌면 범위 안으로 (모바일 ↔ PC 기억값 따로)
    const onResize = () => {
      const saved = Number(sessionStorage.getItem(`${KEY}-${isMobile() ? "m" : "d"}`));
      setCols(saved ? clamp(saved) : null);
    };

    // 브라우저의 두 손가락 확대가 먼저 시작되지 않게 (한 손가락 스크롤은 그대로)
    main.style.touchAction = "pan-y";
    // 커진 목록이 화면 옆으로 넘쳐도 페이지 폭이 늘어나지 않게
    main.style.overflowX = "clip";
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("gesturestart", onGestureStart, { passive: false });
    window.addEventListener("gesturechange", onGestureChange, { passive: false });
    window.addEventListener("gestureend", onGestureEnd);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      main.style.touchAction = "";
      main.style.overflowX = "";
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("gesturestart", onGestureStart);
      window.removeEventListener("gesturechange", onGestureChange);
      window.removeEventListener("gestureend", onGestureEnd);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    // overflowAnchor: 칼럼이 바뀔 때 스크롤 위치는 위에서 직접 맞추므로 브라우저의 자동 보정은 끔
    <ul
      ref={ref}
      className={className}
      style={{ overflowAnchor: "none", ...(cols && { columnCount: cols, columnGap: gapFor(cols) }) }}
    >
      {children}
    </ul>
  );
}
