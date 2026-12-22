"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import LazyVideo from "./lazyVideo";
import { ARROW_TEXT, FIT_BOX, MULTIPLY, fitMedia, mediaLook } from "./media";
import { useSlides } from "./useSlides";

// 상세 페이지 미디어 캐러셀: 왼쪽 절반 클릭 = 이전, 오른쪽 절반 = 다음 (키보드 ←/→도 가능)
// 데스크톱에선 캐러셀 위에서 스크롤해도 넘어감 (아래로 = 다음, 위로 = 이전)
// 넘길 때는 좌우로 슬라이드
export default function ProjectCarousel({ media, title }) {
  const count = media.length;
  const { current, go, jump, slideStyle } = useSlides(count);

  // Works에서 누른 미디어부터 보이게 (?i=2 → 세 번째)
  useEffect(() => {
    const i = Number(new URLSearchParams(window.location.search).get("i"));
    if (Number.isInteger(i) && i > 0 && i < count) jump(i);
  }, [count]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  // 데스크톱 스크롤로 넘기기: 한 번 굴리면(트랙패드 관성 포함) 한 장만, 끝에서는 멈춤
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el || count < 2) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let locked = false; // 한 번 넘긴 뒤, 스크롤이 잠깐 멈출 때까지 더 안 넘김
    let total = 0; // 살짝 스친 스크롤은 무시하려고 모으는 양
    let idle;
    const onWheel = (e) => {
      if (!desktop.matches) return;
      e.preventDefault();
      clearTimeout(idle);
      idle = setTimeout(() => {
        locked = false;
        total = 0;
      }, 200);
      if (locked) return;
      total += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(total) < 30) return;
      const step = total > 0 ? 1 : -1;
      locked = true;
      total = 0;
      go(step, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(idle);
    };
  }, [count]);

  // 모바일 캐러셀 높이: 지금 보이는 사진 높이에 맞춰 부드럽게 바뀜 (최대 화면 70%) → 사진 아래 빈 공간 없음
  // 폭은 화면 폭 - 좌우 여백(2rem). 크기 정보가 없으면 70%
  const cur = media[current];
  const mobileHeight = cur?.width && cur?.height ? `min(70vh, calc((100vw - 2rem) * ${cur.height / cur.width}))` : "70vh";

  return (
    <div ref={box} className="lg:h-full lg:flex lg:flex-col">
      {/* 모바일 이미지 번호: 사진 위 오른쪽에 고정, 숫자만 바뀜
          1장뿐이면 번호 없이 같은 높이의 빈 줄 (키워드와 사진 사이를 한 줄 띄움) */}
      <p className={`lg:hidden mb-1 text-right ${count > 1 ? "" : "invisible"}`} aria-hidden={count > 1 ? undefined : true}>
        {count > 1 ? `${current + 1} / ${count}` : "\u00a0"}
      </p>
      {/* overflow-x-clip: 옆으로 나간 장이 왼쪽 정보 칸 위로 보이지 않게 (아래 번호는 보이게 세로는 그대로)
          모바일은 화면 폭 전체(-mx-4): Prev / Next가 화면 끝에 붙고, 사진은 px-4로 원래 자리 */}
      <div
        style={{ "--h": mobileHeight }}
        className="relative -mx-4 lg:mx-0 h-[var(--h)] transition-[height] duration-[600ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:transition-none lg:h-auto lg:flex-1 lg:min-h-0 overflow-x-clip"
      >
        {media.map((m, index) => {
          // 크기 정보가 있으면 미디어 크기의 상자를 만들어 그 안에 미디어
          const sized = m.width && m.height;
          const fit = fitMedia(m);
          const mediaClass = sized ? `w-full h-full ${mediaLook(m)}` : fit.className;
          return (
            // 미디어는 상자 안에 비율대로 꽉 맞춤(위쪽·가운데)
            <div
              key={m.url}
              style={{ ...FIT_BOX, ...slideStyle(index) }}
              // Multiply는 이 상자에 (크기 맞춤 상자는 따로 그려져 안쪽 미디어만으론 배경과 섞이지 않음)
              className={`absolute inset-0 px-4 lg:px-0 flex items-start justify-center ${m.multiply ? MULTIPLY : ""}`}
              aria-hidden={index !== current}
            >
              <div className={`relative ${sized ? "" : "w-full h-full"}`} style={sized ? fit.style : undefined}>
                {m.type === "video" ? (
                  <LazyVideo src={m.url} poster={m.poster} active={index === current} className={mediaClass} />
                ) : (
                  <Image
                    src={m.url}
                    width={m.width}
                    height={m.height}
                    alt={`${title} ${index + 1}`}
                    sizes="(min-width: 1024px) 80vw, 100vw"
                    className={mediaClass}
                    priority={index === 0}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* 데스크톱 이미지 번호: 사진과 같이 움직이지 않고 제자리에서 숫자만 바뀜
            지금 사진과 같은 크기의 빈 상자를 겹쳐 그 오른쪽 아래에 */}
        {count > 1 && (
          <div style={FIT_BOX} className="absolute inset-0 hidden lg:flex items-start justify-center pointer-events-none">
            <div
              className={`relative ${media[current].width && media[current].height ? "" : "w-full h-full"}`}
              style={fitMedia(media[current]).style}
            >
              <p className="absolute top-full right-0 mt-3 whitespace-nowrap">
                {current + 1} / {count}
              </p>
            </div>
          </div>
        )}

        {count > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Previous image"
              className={`cursor-arrow-left absolute left-0 top-0 w-1/2 h-full z-10 ${ARROW_TEXT} justify-start`}
            >
              <span className="lg:hidden">Prev</span>
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Next image"
              className={`cursor-arrow-right absolute right-0 top-0 w-1/2 h-full z-10 ${ARROW_TEXT} justify-end`}
            >
              <span className="lg:hidden">Next</span>
            </button>
          </>
        )}
      </div>

      {/* 데스크톱: 이미지 아래로 내려간 번호가 들어갈 자리 */}
      {count > 1 && (
        <p className="hidden lg:block mt-3 invisible" aria-hidden="true">
          0
        </p>
      )}
    </div>
  );
}
