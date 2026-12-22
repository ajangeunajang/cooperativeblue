"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  return (
    <Link
      href="/"
      className="w-full flex justify-center"
      onClick={(e) => {
        // 메인에서는 페이지 이동 대신 첫 작품으로 부드럽게 스크롤
        if (pathname !== "/") return;
        e.preventDefault();
        const carousel = document.getElementById("0");
        if (carousel) {
          carousel.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }}
    >
      {/* 로고 모양대로 글자색을 채움 (어두운 배경에선 색이 바뀌어야 해서 이미지 대신 mask)
          cursor-white: 이미지 위에서처럼 커서가 흰색 */}
      <span
        role="img"
        aria-label="Logo"
        className="invert-dark cursor-white fixed top-0 z-10 w-[300px] aspect-[927.15/117.57] bg-ink"
        style={{ mask: "url(/img/logo.svg) center / contain no-repeat", WebkitMask: "url(/img/logo.svg) center / contain no-repeat" }}
      />
    </Link>
  );
}
