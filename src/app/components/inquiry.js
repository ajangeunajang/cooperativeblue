"use client";

import { usePathname } from "next/navigation";

// Contact(프로젝트 문의) 폼이 열리면 주소를 /inquiry로 바꿈 → 이 주소를 보내면 폼이 열린 채로 보임
// 페이지는 그대로 두고 주소만 바꿈 (history.pushState: Next가 usePathname에 반영)
export const INQUIRY_PATH = "/inquiry";

// 이 사이트 안에서 열었으면 닫을 때 뒤로 가기, /inquiry로 바로 들어왔으면 메인 주소로
let pushed = false;

export function useInquiry() {
  const pathname = usePathname();
  const isOpen = pathname === INQUIRY_PATH;

  const open = () => {
    if (isOpen) return;
    window.history.pushState(null, "", INQUIRY_PATH);
    pushed = true;
  };

  const close = () => {
    if (!isOpen) return;
    if (pushed) {
      pushed = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", "/");
      document.title = "(cooperative) Blue";
    }
  };

  return { isOpen, open, close, toggle: () => (isOpen ? close() : open()) };
}
