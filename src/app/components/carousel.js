"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import LazyVideo from "./lazyVideo";
import { FIT_BOX, MULTIPLY, fitMedia, mediaLook } from "./media";

export default function Carousel({ className, projects }) {
  // 프로젝트 하나 = 캐러셀 한 화면
  const images = projects.map((project) => project.media);

  // 각 페이지마다 currentIndex를 따로 관리하도록
  const [currentIndices, setCurrentIndices] = useState(
    new Array(images.length).fill(0)
  );

  const prevSlide = (pageIndex) => {
    setCurrentIndices((prev) => {
      const updated = [...prev];
      updated[pageIndex] =
        updated[pageIndex] === 0
          ? images[pageIndex].length - 1
          : updated[pageIndex] - 1;
      return updated;
    });
  };

  const nextSlide = (pageIndex) => {
    setCurrentIndices((prev) => {
      const updated = [...prev];
      updated[pageIndex] =
        updated[pageIndex] === images[pageIndex].length - 1
          ? 0
          : updated[pageIndex] + 1;
      return updated;
    });
  };

  // 모바일 스와이프: 가로로 40px 넘게 밀면 이전/다음 (세로 스크롤은 그대로)
  const touchStart = useRef(null);
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (pageIndex) => (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextSlide(pageIndex);
    else prevSlide(pageIndex);
  };

  if (!images || images.length === 0) {
    return <div>No media available</div>;
  }

  return (
    <div
      id="carousel"
      className={`${className} fixed top-0 left-0 scrollbar-hidden relative w-screen h-screen scroll-smooth overflow-x-hidden overflow-y-auto snap-y snap-mandatory`}
      onMouseEnter={() => {
        const target = document.getElementById("carousel");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }}
    >
      {images.map((page, pageIndex) => (
        <section
          id={pageIndex}
          key={pageIndex}
          className="relative w-full h-screen flex snap-center flex-col"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd(pageIndex)}
        >
          {page.map((m, index) => {
            const { type, url: src, poster, small } = m;
            const fit = fitMedia(m, small ? "object-center" : "object-top");
            // 크기 정보가 있으면 미디어 크기의 상자 안에 미디어 + 가운데 아래 번호
            const sized = m.width && m.height;
            const mediaClass = sized ? `w-full h-full ${mediaLook(m)}` : fit.className;
            const count = page.length;
            return (
              // 기본: 화면 가득(데스크톱은 위쪽, 모바일은 세로 가운데), 'small': 로고에 가려지지 않게 75% 크기로 가운데
              // 여러 장이면 아래에 번호 자리(pb-10)를 남김
              // Multiply는 이 바깥 상자에 (안쪽 상자는 따로 그려져 배경과 섞이지 않음)
              <div
                key={index}
                className={`absolute inset-0 flex justify-center transition-opacity ease-in-out ${
                  small ? "items-center" : `items-center lg:items-start p-4 ${count > 1 ? "pb-10" : ""}`
                } ${m.multiply ? MULTIPLY : ""} ${index === currentIndices[pageIndex] ? "opacity-100" : "opacity-0"}`}
              >
                <div
                  style={FIT_BOX}
                  className={`flex justify-center ${small ? "w-3/4 h-3/4 items-center" : "w-full h-full items-center lg:items-start"}`}
                >
                  <div className={`relative ${sized ? "" : "w-full h-full"}`} style={sized ? fit.style : undefined}>
                    {type === "video" ? (
                      <LazyVideo
                        className={mediaClass}
                        src={src}
                        poster={poster}
                        active={index === currentIndices[pageIndex]}
                      />
                    ) : (
                      <Image
                        className={mediaClass}
                        src={src}
                        width={m.width}
                        height={m.height}
                        sizes={small ? "75vw" : "100vw"}
                        alt={`${projects[pageIndex].title} ${index + 1}`}
                      />
                    )}
                    {/* 이미지 번호: 이미지 아래 가운데 */}
                    {count > 1 && (
                      <p className="absolute top-full left-1/2 -translate-x-1/2 mt-3 whitespace-nowrap text-[0.8rem]">
                        {index + 1} / {count}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* 이전/다음 버튼 */}
          <button
            onClick={() => prevSlide(pageIndex)}
            className="cursor-arrow-left absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
          ></button>
          <button
            onClick={() => nextSlide(pageIndex)}
            className="cursor-arrow-right absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
          ></button>
        </section>
      ))}
    </div>
  );
}
