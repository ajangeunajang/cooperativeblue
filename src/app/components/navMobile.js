'use client'

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ContactForm from "./contactForm";
import { CloseIcon } from "./backToWorks";
import { INVERT_BLUE } from "./media";
import ThemeToggle from "./themeToggle";
import { useInquiry } from "./inquiry";

export default function NavMobile() {
  // Contact는 주소(/inquiry)로 열고 닫음, 닫을 땐 아래로 내려간 뒤 사라짐
  const inquiry = useInquiry();
  const isDetail = usePathname().startsWith("/works/");
  const [closing, setClosing] = useState(false);

  const closeContact = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      inquiry.close();
    }, 500);
  };

  return (
    <>
      {/* Contact 폼: 닫아도 입력 내용이 남도록 숨기기만 함
          열릴 땐 아래에서 올라오고, 닫힐 땐 아래로 내려감 (아래 메뉴의 반전 효과가 섞이지 않게 메뉴 밖에 둠) */}
      <div
        className={`lg:hidden fixed inset-x-0 top-0 bottom-[1lh] z-20 text-[0.8rem] ${inquiry.isOpen ? "" : "hidden"} ${
          closing ? "sheet-down" : "sheet-up"
        }`}
      >
        <ContactForm className="h-full overflow-y-auto p-4 bg-paper/50 backdrop-blur-md" />
        {/* 닫기(X): 상세 페이지와 같은 1px 선 */}
        <button type="button" onClick={closeContact} aria-label="Close" className="absolute right-4 top-4 block p-2 -m-2">
          <CloseIcon />
        </button>
      </div>

      {/* 상세에서만: 메뉴 뒤로 글이 지나갈 때 겹쳐 보이지 않게, 위로 갈수록 옅어지는 배경색 + blur
          시트보다 위, 메뉴보다 아래 (메뉴 안에 넣으면 메뉴의 반전 효과에 섞임) */}
      {isDetail && (
        <div
          aria-hidden="true"
          className="lg:hidden fixed inset-x-0 -bottom-2 h-[4.5rem] z-10 pointer-events-none bg-gradient-to-t from-paper from-35% to-paper/0 backdrop-blur-sm [mask-image:linear-gradient(to_top,black_45%,transparent)]"
        />
      )}

      {/* 아래 메뉴: 반전(difference)이라 배경 위에선 파란색, 이미지 위에서도 보임 */}
      <ol className={`lg:hidden w-screen h-screen fixed z-20 pointer-events-none text-[0.8rem] ${INVERT_BLUE}`}>
      <li className="fixed bottom-0 pointer-events-auto pl-4 z-20">
        <button
          onClick={() => (inquiry.isOpen ? closeContact() : inquiry.open())}
          className="z-2 pl-8 border-l border-current focus:outline-none"
        >
          Contact
        </button>
      </li>
      <li className="fixed bottom-0 pointer-events-auto left-[35%] z-3">
        <Link href="/about" className="pl-8 border-l border-current">About</Link>
      </li>
      <li className="fixed bottom-0 pointer-events-auto right-0 pr-4 z-4">
        <Link href='/works' className="pl-8 border-l border-current">Works</Link>
        {/* Works 세로선 왼쪽 (손가락으로 누르기 쉽게 위로 넓게) */}
        <ThemeToggle className="absolute right-full mr-6 bottom-0 w-10 h-10 pt-[calc(2.5rem-1lh)]" />
      </li>
      </ol>
    </>
  );
}
