"use client";

import { useEffect } from "react";

// Works 썸네일: 커서가 올라간 것 하나만 커서 쪽으로 살짝 끌려옴 (벗어나면 제자리로)
// 목록에서 한 번만 듣고, 올라간 썸네일 하나만 재고 옮겨서 썸네일이 많아도 가벼움
// 링크가 아니라 안의 사진·영상을 옮김: 바깥을 옮기면 Multiply가 배경과 안 섞임, 칼럼 전환(li)과도 안 겹침
// 부드러운 움직임은 works/page.js의 transition이 담당
const MAX = 8; // px, 썸네일 가장자리에 커서가 있을 때 움직이는 거리

const clamp = (value) => Math.min(1, Math.max(-1, value));

export function useMagneticItems(ref) {
  useEffect(() => {
    const list = ref.current;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active = null;

    const reset = () => {
      if (active) active.style.transform = "";
      active = null;
    };

    const onMove = (e) => {
      const link = media.matches && e.pointerType !== "touch" ? e.target.closest("a") : null;
      const item = link?.firstElementChild ?? null;
      if (item !== active) reset();
      if (!item) return;
      active = item;
      // 움직이지 않는 링크를 기준으로 재서 떨리지 않게
      const { left, top, width, height } = link.getBoundingClientRect();
      const x = clamp(((e.clientX - left) / width) * 2 - 1) * MAX;
      const y = clamp(((e.clientY - top) / height) * 2 - 1) * MAX;
      item.style.transform = `translate(${x}px, ${y}px)`;
    };

    list.addEventListener("pointermove", onMove);
    list.addEventListener("pointerover", onMove); // 스크롤로 커서 아래 썸네일이 바뀌는 경우
    list.addEventListener("pointerleave", reset);
    return () => {
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerover", onMove);
      list.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [ref]);
}
