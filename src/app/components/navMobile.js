'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import CopyEmail from "./copyEmail";
import ContactForm from "./contactForm";
import { CloseIcon } from "./backToWorks";
import { INVERT_BLUE } from "./media";
import { useInquiry } from "./inquiry";

export default function NavMobile() {
  const [active, setActive] = useState(null);
  // Contact는 주소(/inquiry)로 열고 닫음, 닫을 땐 아래로 내려간 뒤 사라짐
  const inquiry = useInquiry();
  const [closing, setClosing] = useState(false);

  const toggleContent = (section) => {
    setActive(active === section ? null : section);
  };

  const closeContact = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      inquiry.close();
    }, 500);
  };

  // Contact를 열면 About은 닫음
  useEffect(() => {
    if (inquiry.isOpen) setActive(null);
  }, [inquiry.isOpen]);

  return (
    <>
      {/* Contact 폼: 닫아도 입력 내용이 남도록 숨기기만 함
          열릴 땐 아래에서 올라오고, 닫힐 땐 아래로 내려감 (아래 메뉴의 반전 효과가 섞이지 않게 메뉴 밖에 둠) */}
      <div
        className={`lg:hidden fixed inset-x-0 top-0 bottom-[1lh] z-20 text-[0.8rem] ${inquiry.isOpen ? "" : "hidden"} ${
          closing ? "sheet-down" : "sheet-up"
        }`}
      >
        <ContactForm className="h-full overflow-y-auto p-4 bg-[#e9e9e9]/50 backdrop-blur-md" />
        {/* 닫기(X): 상세 페이지와 같은 1px 선 */}
        <button type="button" onClick={closeContact} aria-label="Close" className="absolute right-4 top-4 block p-2 -m-2">
          <CloseIcon />
        </button>
      </div>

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
        {active === "about" && (
          <div className="opacity-100 transition-opacity duration-500">
            <p className="whitespace-nowrap">
              Graphic + Web + Design
              <br />
              based in Seoul and Daejeon, KR
            </p>
            <div className="mt-[1lh] whitespace-nowrap">
              <CopyEmail />
              <Link href="https://www.instagram.com/ajangeunajang/" passHref>
                <span className="font-[Inter]">↗</span> instagram
              </Link>
            </div>
          </div>
        )}
        <button
          onClick={() => toggleContent("about")}
          className="pl-8 border-l border-current focus:outline-none"
        >
          About
        </button>
      </li>
      <li className="fixed bottom-0 pointer-events-auto right-0 pr-4 z-4">
        <Link href='/works' className="pl-8 border-l border-current">Works</Link>
      </li>
      </ol>
    </>
  );
}
