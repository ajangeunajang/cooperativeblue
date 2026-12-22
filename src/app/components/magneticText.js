"use client";

import { useEffect, useRef } from "react";

// PC 메뉴 글자·배경색 토글: 커서가 가까이 오면 커서 쪽으로 끌려오고, 멀어지면 제자리로 (세로선은 그대로)
// PC 폭(lg)에서 마우스가 있는 기기에서만, '동작 줄이기'를 켠 기기에서는 안 움직임
const RADIUS = 40; // px, 글자 둘레에서 이 거리 안에 들어오면 끌리기 시작
const PULL = 0.6; // 글자 가운데에서 커서까지 거리 중 따라가는 비율
const MAX_X = 16; // px, 최대로 움직이는 거리
const MAX_Y = 12;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function MagneticText({ children }) {
  // 바깥은 제자리를 재는 용도, 안쪽만 움직임 (움직인 위치를 다시 재서 떨리는 일이 없게)
  const box = useRef(null);
  const text = useRef(null);

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    const reset = () => {
      if (text.current) text.current.style.transform = "";
    };

    const onMove = (e) => {
      if (!media.matches || e.pointerType === "touch") return reset();
      const { left, right, top, bottom, width, height } = box.current.getBoundingClientRect();
      if (!width) return; // 숨겨진 모바일 메뉴의 토글
      const distance = Math.hypot(
        Math.max(left - e.clientX, 0, e.clientX - right),
        Math.max(top - e.clientY, 0, e.clientY - bottom)
      );
      if (distance >= RADIUS) return reset();
      // 가까울수록 세게 끌려서, 범위의 경계에서 갑자기 튀지 않음
      const pull = PULL * (1 - distance / RADIUS);
      const x = clamp((e.clientX - left - width / 2) * pull, -MAX_X, MAX_X);
      // 메뉴가 화면 맨 위에 붙어 있어 위로는 움직이지 않음 (글자가 잘리지 않게)
      const y = clamp((e.clientY - top - height / 2) * pull, 0, MAX_Y);
      text.current.style.transform = `translate(${x}px, ${y}px)`;
    };

    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <span ref={box} className="inline-flex">
      <span ref={text} className="transition-transform duration-300 ease-out">
        {children}
      </span>
    </span>
  );
}
