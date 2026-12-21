"use client";

import { useLayoutEffect, useState } from "react";

// 캐러셀 좌우 슬라이드 (메인·상세 공통)
// 다음으로 가면: 새 장은 오른쪽에서 들어오고, 지금 장은 왼쪽으로 나감 (이전은 반대)
// 두 단계로 그림: ① 새 장을 들어올 쪽에 미리 놓고(애니메이션 없이) ② 바로 가운데로 미끄러지게
//   → 장 수가 2장이거나 마지막 → 처음으로 넘어가도 항상 누른 방향으로 움직임
const EASE = "transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1)";

export function useSlides(count) {
  // phase: idle(움직임 없음) | prep(①) | run(②)
  const [s, setS] = useState({ current: 0, prev: null, dir: 1, phase: "idle" });

  useLayoutEffect(() => {
    if (s.phase !== "prep") return;
    // ①의 위치를 브라우저가 먼저 반영하게 한 뒤 ②로
    void document.body.offsetWidth;
    setS((x) => ({ ...x, phase: "run" }));
  }, [s]);

  // step: +1 다음, -1 이전 / wrap: 끝에서 처음으로 돌아갈지 (false면 끝에서 멈춤)
  const go = (step, wrap = true) =>
    setS((x) => {
      let next = x.current + step;
      next = wrap ? (next + count) % count : Math.min(count - 1, Math.max(0, next));
      if (next === x.current) return x;
      return { current: next, prev: x.current, dir: step > 0 ? 1 : -1, phase: "prep" };
    });

  // 애니메이션 없이 바로 그 장으로 (Works에서 누른 이미지부터 보일 때)
  const jump = (index) => setS({ current: index, prev: null, dir: 1, phase: "idle" });

  // 각 장의 위치·움직임
  const slideStyle = (index) => {
    const { current, prev, dir, phase } = s;
    if (index === current) {
      if (phase === "prep") return { transform: `translateX(${dir * 100}%)`, transition: "none" };
      return { transform: "translateX(0)", transition: phase === "run" ? EASE : "none" };
    }
    if (index === prev) {
      if (phase === "prep") return { transform: "translateX(0)", transition: "none" };
      return { transform: `translateX(${-dir * 100}%)`, transition: EASE };
    }
    // 나머지 장은 화면 밖에 숨겨 둠
    return { transform: "translateX(100%)", transition: "none", visibility: "hidden" };
  };

  return { current: s.current, go, jump, slideStyle };
}
