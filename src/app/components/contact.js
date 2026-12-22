'use client'

import ContactForm from "./contactForm";
import { useInquiry } from "./inquiry";
import MagneticText from "./magneticText";

// 열면 주소가 /inquiry로 바뀜 (모바일 Contact와 같은 주소)
export function ContactButton() {
  const { toggle } = useInquiry();

  return (
    <button onClick={toggle} className="pointer-events-auto inline-block pl-10 border-l border-ink focus:outline-none relative after:absolute after:left-0 after:-right-4 after:top-0 after:h-9">
      <MagneticText>Contact</MagneticText>
    </button>
  );
}

// 닫아도 입력 내용이 남도록 숨기기만 함
// 폼을 드래그로 옮기면 원래 자리는 빈 상자로 남으므로 클릭이 통과하게 함
export function ContactPanel() {
  const { isOpen: open, close } = useInquiry();

  return (
    <div className={`pointer-events-none ${open ? "" : "hidden"}`}>
      <ContactForm draggable open={open} onClose={close} className="w-72 p-3 bg-paper/50 backdrop-blur-md" />
    </div>
  );
}
