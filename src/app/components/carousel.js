"use client";
import { useRef } from "react";
import Image from "next/image";
import LazyVideo from "./lazyVideo";
import { FIT_BOX, MULTIPLY, fitMedia, mediaLook } from "./media";
import { useSlides } from "./useSlides";

export default function Carousel({ className, projects }) {
  if (!projects || projects.length === 0) {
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
      {/* 프로젝트 하나 = 캐러셀 한 화면 */}
      {projects.map((project, pageIndex) => (
        <CarouselPage key={pageIndex} id={pageIndex} media={project.media} title={project.title} />
      ))}
    </div>
  );
}

// 한 프로젝트의 화면: 좌우로 슬라이드하며 넘김 (화면 왼쪽·오른쪽 누르기, 모바일은 스와이프도)
function CarouselPage({ id, media, title }) {
  const count = media.length;
  const { current, go, slideStyle } = useSlides(count);

  // 모바일 스와이프: 가로로 40px 넘게 밀면 이전/다음 (세로 스크롤은 그대로)
  const touchStart = useRef(null);
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? 1 : -1);
  };

  return (
    <section
      id={id}
      className="relative w-full h-screen flex snap-center flex-col"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {media.map((m, index) => {
        const { type, url: src, poster, small } = m;
        const fit = fitMedia(m, small ? "object-center" : "object-top");
        // 크기 정보가 있으면 미디어 크기의 상자 안에 미디어 + 가운데 아래 번호
        const sized = m.width && m.height;
        const mediaClass = sized ? `w-full h-full ${mediaLook(m)}` : fit.className;
        return (
          // 기본: 화면 가득(데스크톱은 위쪽, 모바일은 세로 가운데), 'small': 로고에 가려지지 않게 75% 크기로 가운데
          // 여러 장이면 아래에 번호 자리(pb-10)를 남김
          // Multiply는 이 바깥 상자에 (안쪽 상자는 따로 그려져 배경과 섞이지 않음)
          <div
            key={index}
            style={slideStyle(index)}
            aria-hidden={index !== current}
            className={`absolute inset-0 flex justify-center ${
              small ? "items-center" : `items-center lg:items-start p-4 ${count > 1 ? "pb-10" : ""}`
            } ${m.multiply ? MULTIPLY : ""}`}
          >
            <div
              style={FIT_BOX}
              className={`flex justify-center ${small ? "w-3/4 h-3/4 items-center" : "w-full h-full items-center lg:items-start"}`}
            >
              <div className={`relative ${sized ? "" : "w-full h-full"}`} style={sized ? fit.style : undefined}>
                {type === "video" ? (
                  <LazyVideo className={mediaClass} src={src} poster={poster} active={index === current} />
                ) : (
                  <Image
                    className={mediaClass}
                    src={src}
                    width={m.width}
                    height={m.height}
                    sizes={small ? "75vw" : "100vw"}
                    alt={`${title} ${index + 1}`}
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
        onClick={() => go(-1)}
        className="cursor-arrow-left absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
      ></button>
      <button
        onClick={() => go(1)}
        className="cursor-arrow-right absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
      ></button>
    </section>
  );
}
