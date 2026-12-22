"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import LazyVideo from "./lazyVideo";
import MediaImage from "./mediaImage";
import { FIT_BOX, INVERT_BLUE, MULTIPLY, fitMedia, mediaLook } from "./media";
import { useSlides } from "./useSlides";

export default function Carousel({ className, projects }) {
  // 지금 화면에 보이는 프로젝트 (모바일 고정 Prev / Next를 보일지, 무엇을 넘길지)
  const [visible, setVisible] = useState(0);
  const goRefs = useRef([]); // 프로젝트별 go(step)
  // 프로젝트별 지금 이미지 순서 (고정된 번호에 표시)
  const [currents, setCurrents] = useState({});
  const onCurrent = useCallback((id, current) => setCurrents((x) => ({ ...x, [id]: current })), []);

  // 한 프로젝트 = 한 화면 높이라 스크롤 위치로 바로 알 수 있음
  const visibleIndex = () => {
    const el = document.getElementById("carousel");
    return el ? Math.round(el.scrollTop / el.clientHeight) : 0;
  };

  if (!projects || projects.length === 0) {
    return <div>No media available</div>;
  }

  const visibleCount = projects[visible]?.media.length ?? 0;

  return (
    <>
    <div
      id="carousel"
      className={`${className} fixed top-0 left-0 scrollbar-hidden relative w-screen h-screen scroll-smooth overflow-x-hidden overflow-y-auto snap-y snap-mandatory`}
      onScroll={() => setVisible(visibleIndex())}
      onMouseEnter={() => {
        const target = document.getElementById("carousel");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }}
    >
      {/* 프로젝트 하나 = 캐러셀 한 화면 */}
      {projects.map((project, pageIndex) => (
        <CarouselPage key={pageIndex} id={pageIndex} media={project.media} title={project.title} goRefs={goRefs} onCurrent={onCurrent} />
      ))}
    </div>

    {/* 이미지 번호: 화면 아래 가운데에 고정, 스크롤하거나 넘기면 숫자만 바뀜 (모바일은 하단 메뉴 위)
        스크롤 중 사진이 뒤로 지나가도 보이게 반전, 이미지가 1장인 프로젝트에선 숨김 */}
    {visibleCount > 1 && (
      <p className={`fixed bottom-10 lg:bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none whitespace-nowrap text-[0.8rem] ${INVERT_BLUE}`}>
        {(currents[visible] ?? 0) + 1} / {visibleCount}
      </p>
    )}

    {/* 모바일 Prev / Next: 화면에 고정, 하단 메뉴(Contact·About·Works)와 같은 글자 크기·반전 효과, 글자만 양끝에
        이미지가 1장인 프로젝트에선 숨김 */}
    <div
      className={`lg:hidden fixed inset-x-0 top-1/2 -translate-y-1/2 z-10 flex justify-between pointer-events-none text-[0.8rem] ${INVERT_BLUE} ${
        visibleCount > 1 ? "" : "invisible"
      }`}
    >
      {[["Prev", -1], ["Next", 1]].map(([label, step]) => (
        <button
          key={label}
          type="button"
          onClick={() => goRefs.current[visibleIndex()]?.(step)}
          className="pointer-events-auto py-4 -my-4 focus:outline-none"
        >
          {label}
        </button>
      ))}
    </div>
    </>
  );
}

// 한 프로젝트의 화면: 좌우로 슬라이드하며 넘김 (화면 왼쪽·오른쪽 누르기, 모바일은 스와이프도)
function CarouselPage({ id, media, title, goRefs, onCurrent }) {
  const count = media.length;
  const { current, go, slideStyle } = useSlides(count);

  useEffect(() => {
    goRefs.current[id] = go;
  });
  useEffect(() => onCurrent(id, current), [id, current, onCurrent]);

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
      {media.map((m, index) => (
        // Multiply는 이 바깥 상자에 (안쪽 상자는 따로 그려져 배경과 섞이지 않음)
        <Frame
          key={index}
          m={m}
          count={count}
          style={slideStyle(index)}
          aria-hidden={index !== current}
          className={m.multiply ? MULTIPLY : ""}
        >
          {m.type === "video" ? (
            <LazyVideo className={mediaClass(m)} src={m.url} poster={m.poster} active={index === current} />
          ) : (
            <MediaImage
              className={mediaClass(m)}
              src={m.url}
              width={m.width}
              height={m.height}
              sizes={m.small ? "80vw" : "100vw"}
              alt={`${title} ${index + 1}`}
            />
          )}
        </Frame>
      ))}

      {/* 이전/다음 버튼: 2장 이상일 때만 (1장이면 화살표 커서도 없음) */}
      {count > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="cursor-arrow-left absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
          />
          <button
            onClick={() => go(1)}
            aria-label="Next image"
            className="cursor-arrow-right absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-[45vw] h-[50vh]"
          />
        </>
      )}
    </section>
  );
}

// 크기 정보가 있으면 미디어 크기의 상자에 맞춤
const mediaClass = (m) => {
  const fit = fitMedia(m, m.small ? "object-center" : "object-top");
  return m.width && m.height ? `w-full h-full ${mediaLook(m)}` : fit.className;
};

// 한 장의 자리: 기본은 화면 가득(데스크톱은 위쪽, 모바일은 세로 가운데), 'small'은 로고에 가려지지 않게 80% 크기로 가운데
// 여러 장이면 아래에 번호 자리를 남김 (모바일은 하단 메뉴까지 pb-16). 안쪽 상자는 미디어 크기 → 번호를 미디어 바로 아래에 둘 수 있음
function Frame({ m, count, className = "", children, ...props }) {
  const { small } = m;
  const fit = fitMedia(m, small ? "object-center" : "object-top");
  const sized = m.width && m.height;
  return (
    <div
      {...props}
      className={`absolute inset-0 flex justify-center ${
        small ? "items-center" : `items-center lg:items-start p-4 ${count > 1 ? "pb-16 lg:pb-10" : ""}`
      } ${className}`}
    >
      <div
        style={FIT_BOX}
        className={`flex justify-center ${small ? "w-4/5 h-4/5 items-center" : "w-full h-full items-center lg:items-start"}`}
      >
        <div className={`relative ${sized ? "" : "w-full h-full"}`} style={sized ? fit.style : undefined}>
          {children}
        </div>
      </div>
    </div>
  );
}
