"use client";
import { useEffect, useRef, useState } from "react";

// twoLines: 데스크톱에서 두 줄로 (상세 페이지의 좁은 왼쪽 칸)
// inline: Works처럼 일반 페이지 맨 아래에 두는 경우 (메인의 자동 스크롤 없음)
export default function Footer({ className = "", inline = false, twoLines = false }) {
  const footerRef = useRef(null);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    if (inline) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFooterVisible(true);
        }
      },
      { threshold: 0.5 } // footer가 50% 이상 보일 때 감지
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => {
      if (footerRef.current) {
        observer.unobserve(footerRef.current);
      }
    };
  }, [inline]);

  useEffect(() => {
    if (footerVisible) {
      const timeout = setTimeout(() => {
        const target = document.getElementById("carousel");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 2000);
    //   2초 후 id 0인 테그 상단 위치

      return () => clearTimeout(timeout);
    }
  }, [footerVisible]);

  return (
    // 메인: 캐러셀(100vh) 바로 아래에 둠. 100%는 아이폰 주소창이 보일 때 100vh보다 짧아서 캐러셀과 겹침
    // 모바일은 아래 메뉴에 가려지지 않게 아래 여백을 넉넉히 (다른 페이지와 같은 간격)
    <footer
      ref={footerRef}
      className={`${className} ${inline ? "" : "absolute top-[100vh] left-0 p-4 pb-16 lg:pb-4"} text-[0.8rem] w-full`}
    >
      © 2023 Cooperative Blue. {twoLines && <br className="hidden lg:inline" />}
      All rights reserved.
    </footer>
  );
}
