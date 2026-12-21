"use client";

import Link from "next/link";
import { useSheet } from "./projectSheet";

// 1px X 그림 (상세 닫기, Contact 팝업 닫기에서 함께 사용)
export function CloseIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M1 1L17 17M17 1L1 17" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// 상세 → Works 닫기(1px X): 시트면 내려가며 닫히고, 일반 페이지면 Works로 이동
export default function BackToWorks({ className = "" }) {
  const closeSheet = useSheet();
  // 선은 크기와 상관없이 1px, 누르기 쉽게 그림보다 넓은 영역
  const props = { "aria-label": "Close", className: `block p-2 -m-2 ${className}` };
  const icon = <CloseIcon />;
  return closeSheet ? (
    <button type="button" onClick={closeSheet} {...props}>
      {icon}
    </button>
  ) : (
    <Link href="/works" {...props}>
      {icon}
    </Link>
  );
}
