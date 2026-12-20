"use client";
import { useState } from "react";
import Image from "next/image";
import LazyVideo from "./lazyVideo";
import { ROUNDED } from "./rounded";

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
        >
          {page.map(({ type, url: src, poster, width, height, rounded, small }, index) => (
            // 기본: 화면 가득(위쪽 정렬), 'small': 로고에 가려지지 않게 75% 크기로 가운데
            <div
              key={index}
              className={`absolute inset-0 flex justify-center transition-opacity ease-in-out ${
                small ? "items-center" : "items-start p-4"
              } ${index === currentIndices[pageIndex] ? "opacity-100" : "opacity-0"}`}
            >
              {/* 미디어는 실제 비율대로 상자 안에 맞춤 → 라운딩이 보이는 모서리에 적용됨 */}
              <div
                className={`flex justify-center ${
                  small ? "w-3/4 h-3/4 items-center" : "w-full h-full items-start"
                }`}
              >
                {type === "video" ? (
                  <LazyVideo
                    className={`max-w-full max-h-full ${rounded ? ROUNDED : ""}`}
                    src={src}
                    poster={poster}
                    active={index === currentIndices[pageIndex]}
                  />
                ) : (
                  <Image
                    src={src}
                    width={width ?? 0}
                    height={height ?? 0}
                    sizes={small ? "75vw" : "100vw"}
                    alt={`${projects[pageIndex].title} ${index + 1}`}
                    className={`w-auto h-auto max-w-full max-h-full ${rounded ? ROUNDED : ""}`}
                  />
                )}
              </div>
            </div>
          ))}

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
