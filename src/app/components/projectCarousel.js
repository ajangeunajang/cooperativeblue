"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import LazyVideo from "./lazyVideo";
import { ROUNDED } from "./rounded";

// 상세 페이지 미디어 캐러셀: 왼쪽 절반 클릭 = 이전, 오른쪽 절반 = 다음 (키보드 ←/→도 가능)
export default function ProjectCarousel({ media, title }) {
  const [current, setCurrent] = useState(0);
  const count = media.length;
  const go = (step) => setCurrent((i) => (i + step + count) % count);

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
        {media.map((m, index) => (
          // 미디어는 실제 비율대로 상자 안에 맞춤(위쪽·가운데) → 라운딩이 보이는 모서리에 적용됨
          <div
            key={m.url}
            className={`absolute inset-0 flex items-start justify-center transition-opacity ease-in-out ${
              index === current ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={index !== current}
          >
            {m.type === "video" ? (
              <LazyVideo
                src={m.url}
                poster={m.poster}
                active={index === current}
                className={`max-w-full max-h-full ${m.rounded ? ROUNDED : ""}`}
              />
            ) : (
              <Image
                src={m.url}
                width={m.width ?? 0}
                height={m.height ?? 0}
                alt={`${title} ${index + 1}`}
                sizes="(min-width: 1024px) 80vw, 100vw"
                className={`w-auto h-auto max-w-full max-h-full ${m.rounded ? ROUNDED : ""}`}
                priority={index === 0}
              />
            )}
          </div>
        ))}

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

      {count > 1 && (
        <p className="mt-3">
          {current + 1} / {count}
        </p>
      )}
    </div>
  );
}
