"use client";

import { useEffect, useRef, useState } from "react";

// 마우스를 따라다니는 1px 십자 커서
// 사진의 이전/다음 영역(.cursor-arrow-left/right) 위에서는 십자 선이 길이 그대로 45도 돌아 < / > 가 됨
// 십자는 평소 15px, 링크·버튼처럼 누를 수 있는 것 위에서는 32px로 늘어남 (LENGTH × scale)
// 색은 반전(흰색 + difference) → 밝은 배경에선 진하게, 사진 위에선 사진 색이 뒤집혀 어디서든 보임
// 단, 누를 수 있는 사진·영상(Works 썸네일 등)과 .cursor-white(상세 이전/다음 프로젝트) 위에서는 반전 없이 흰색
// 화살표일 때는 아래에 Prev / Next 글자 (글자도 반전)
// 누를 수 있는 것을 클릭하면 십자가 90도 돎 (십자는 90도 돌아도 같은 모양이라 그대로 이어짐)
// 마우스가 있는 기기에서만 켜짐 (터치 기기·JS가 꺼진 경우엔 기본 커서)

// 선 두 개(가로·세로, 길이 같음)가 가운데에서 교차하는 십자
// 화살표가 될 때도 길이는 그대로, 각 선이 45도 돌면서 위/아래로 옮겨 끝이 한 점에서 만남
const LENGTH = 20; // px, 선 하나의 길이
const H = (LENGTH / 2) * Math.SQRT1_2; // 45도로 기운 선의 절반이 가로·세로로 차지하는 길이

// 상태별 선 두 개의 위치(가운데 기준)·각도, 길이 배율, 색, 반전 여부
// right(>): 두 선이 시계 방향으로 45도 돌아 오른쪽 한 점에서 만남
// left(<):  두 선이 반시계 방향으로 45도 돌아 왼쪽 한 점에서 만남
const BLUE = "#00386C";
const STATES = {
  cross: { lines: [[0, 0, 0], [0, 0, 90]], scale: 0.75, color: "#ffffff", invert: true },
  link: { lines: [[0, 0, 0], [0, 0, 90]], scale: 1.6, color: "#ffffff", invert: true },
  media: { lines: [[0, 0, 0], [0, 0, 90]], scale: 1.6, color: "#ffffff", invert: false },
  right: { lines: [[0, -H, 45], [0, H, 135]], scale: 1, color: "#ffffff", invert: true },
  left: { lines: [[0, -H, -45], [0, H, 45]], scale: 1, color: "#ffffff", invert: true },
};

const isCross = (state) => state === "cross" || state === "link" || state === "media";

// 다음 각도: 지금 각도에서 가장 적게 돌아 목표 모양이 되도록
// 선은 180도 돌아도 같은 모양, 십자는 90도 돌아도 같은 모양(선 두 개가 자리를 바꿈)
function nextAngles(prev, state) {
  const [a, b] = STATES[state].lines.map((line) => line[2]);
  if (isCross(state)) {
    const first = a + 90 * Math.round((prev[0] - a) / 90);
    return [first, first + 90];
  }
  const near = (target, from) => target + 180 * Math.round((from - target) / 180);
  return [near(a, prev[0]), near(b, prev[1])];
}

function stateFor(target) {
  if (!(target instanceof Element)) return "cross";
  if (target.closest("input, textarea, select, [contenteditable='true']")) return "text";
  if (target.closest(".cursor-arrow-left")) return "left";
  if (target.closest(".cursor-arrow-right")) return "right";
  const clickable = target.closest("a[href], button, label, summary, [role='button'], .cursor-pointer");
  if (clickable) return target.closest("img, video, .cursor-white") ? "media" : "link";
  return "cross";
}

export default function Cursor() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState("cross");
  const [visible, setVisible] = useState(false);
  const [angles, setAngles] = useState([0, 90]);

  // 상태가 바뀌면 선 각도를 가장 가까운 목표로
  useEffect(() => {
    if (STATES[state]) setAngles((prev) => nextAngles(prev, state));
  }, [state]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(fine.matches);
    update();
    fine.addEventListener("change", update);
    return () => fine.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    const onMove = (e) => {
      // +0.5: 1px 선이 픽셀 경계에 걸쳐 흐려지지 않게 픽셀 가운데에
      ref.current.style.transform = `translate3d(${e.clientX + 0.5}px, ${e.clientY + 0.5}px, 0)`;
      setState(stateFor(e.target));
      setVisible(true);
    };
    // 스크롤로 커서 아래 요소가 바뀌는 경우
    const onOver = (e) => setState(stateFor(e.target));
    const onLeave = () => setVisible(false);
    // 클릭: 링크·버튼처럼 누를 수 있는 것을 누를 때만 90도 회전
    // (빈 곳은 그대로, 화살표는 돌면 방향이 바뀌므로 그대로)
    const onDown = (e) => {
      if (isCross(stateFor(e.target)) && stateFor(e.target) !== "cross") setAngles((prev) => prev.map((angle) => angle + 90));
    };

    // 링크를 누른 채 커서가 몇 px만 움직여도 브라우저가 '링크 끌기'로 여겨 클릭이 안 되는 것을 막음
    const onDragStart = (e) => {
      if (e.target instanceof Element && e.target.closest("a[href]")) e.preventDefault();
    };

    window.addEventListener("dragstart", onDragStart);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerover", onOver);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("dragstart", onDragStart);
      window.removeEventListener("pointerdown", onDown);
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const shape = STATES[state] ?? STATES.cross;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999]"
      style={{
        opacity: visible && state !== "text" ? 1 : 0,
        mixBlendMode: shape.invert ? "difference" : "normal",
      }}
    >
      {shape.lines.map(([x, y], i) => (
        // 색은 반전과 함께 바로 바뀜 (서서히 바뀌면 반전 중간색이 잠깐 보임), 길이·각도는 부드럽게
        <span
          key={i}
          className="absolute h-px transition-transform duration-300 ease-out"
          style={{
            width: LENGTH,
            backgroundColor: shape.color,
            left: -LENGTH / 2,
            top: -0.5,
            transform: `translate(${x}px, ${y}px) rotate(${angles[i]}deg) scaleX(${shape.scale})`,
          }}
        />
      ))}
      {/* 화살표일 때 아래에 Prev / Next */}
      {[
        ["left", "Prev"],
        ["right", "Next"],
      ].map(([key, label]) => (
        <span
          key={key}
          className="absolute left-0 top-4 -translate-x-1/2 whitespace-nowrap text-[0.7rem] leading-none transition-opacity duration-300 ease-out"
          style={{ opacity: state === key ? 1 : 0, color: shape.invert ? "#ffffff" : BLUE }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
