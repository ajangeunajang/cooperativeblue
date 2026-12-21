"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import LazyVideo from "./lazyVideo";
import { FIT_BOX, MULTIPLY, fitMedia, mediaLook } from "./media";

// 상세 페이지 미디어 캐러셀: 왼쪽 절반 클릭 = 이전, 오른쪽 절반 = 다음 (키보드 ←/→도 가능)
export default function ProjectCarousel({ media, title }) {
  const [current, setCurrent] = useState(0);
  const count = media.length;
  const go = (step) => setCurrent((i) => (i + step + count) % count);

  // Works에서 누른 미디어부터 보이게 (?i=2 → 세 번째)
  useEffect(() => {
    const i = Number(new URLSearchParams(window.location.search).get("i"));
    if (Number.isInteger(i) && i > 0 && i < count) setCurrent(i);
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

  return (
    <div className="lg:h-full lg:flex lg:flex-col">
      <div className="relative w-full h-[70vh] lg:h-auto lg:flex-1 lg:min-h-0">
        {media.map((m, index) => {
          // 크기 정보가 있으면 미디어 크기의 상자를 만들어 그 안에 미디어 + 오른쪽 아래 번호
          const sized = m.width && m.height;
          const fit = fitMedia(m);
          const mediaClass = sized ? `w-full h-full ${mediaLook(m)}` : fit.className;
          return (
            // 미디어는 상자 안에 비율대로 꽉 맞춤(위쪽·가운데)
            <div
              key={m.url}
              style={FIT_BOX}
              // Multiply는 이 상자에 (크기 맞춤 상자는 따로 그려져 안쪽 미디어만으론 배경과 섞이지 않음)
              className={`absolute inset-0 flex items-start justify-center transition-opacity ease-in-out ${
                m.multiply ? MULTIPLY : ""
              } ${index === current ? "opacity-100" : "opacity-0"}`}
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
                {/* 이미지 번호: 이미지 오른쪽 아래 */}
                {count > 1 && (
                  <p className="absolute top-full right-0 mt-3 whitespace-nowrap">
                    {index + 1} / {count}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="cursor-arrow-left absolute left-0 top-0 w-1/2 h-full z-10"
            />
            <button
              onClick={() => go(1)}
              aria-label="Next image"
              className="cursor-arrow-right absolute right-0 top-0 w-1/2 h-full z-10"
            />
          </>
        )}
      </div>

      {/* 이미지 아래로 내려간 번호가 들어갈 자리 */}
      {count > 1 && (
        <p className="mt-3 invisible" aria-hidden="true">
          0
        </p>
      )}
    </div>
  );
}
