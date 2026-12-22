"use client";

import { useEffect, useRef, useState } from "react";

// 화면에 보이고(active) 현재 슬라이드일 때만 영상을 내려받아 재생
// → 페이지를 열 때 모든 영상이 한꺼번에 로딩되어 느려지는 것을 방지
// 영상이 준비되기 전엔 poster(첫 장면 이미지, Keystatic에서 지정)를 보여줌
export default function LazyVideo({ src, poster, width, height, active = true, className = "", style }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  // 포스터를 받을 때까지 스켈레톤 (포스터가 없으면 크기를 몰라 표시 안 함)
  const [loading, setLoading] = useState(Boolean(poster));

  useEffect(() => {
    if (!poster) return;
    const img = new window.Image(); // video의 poster와 같은 주소라 한 번만 받음
    img.onload = img.onerror = () => setLoading(false);
    img.src = poster;
    return () => {
      img.onload = img.onerror = null;
    };
  }, [poster]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "50% 0px", // 화면에 들어오기 조금 전부터 미리 로딩
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const shouldPlay = inView && active;

  useEffect(() => {
    const video = ref.current;
    if (shouldPlay) {
      video.preload = "auto";
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlay]);

  return (
    <video
      ref={ref}
      className={`${className} ${loading ? "skeleton" : ""}`}
      onLoadedData={() => setLoading(false)}
      style={style}
      src={src}
      poster={poster ?? undefined}
      width={width}
      height={height}
      loop
      muted
      playsInline
      webkit-playsinline="true"
      disablePictureInPicture
      preload="none"
    />
  );
}
