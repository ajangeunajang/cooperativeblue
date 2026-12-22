import Link from "next/link";
import { ContactButton, ContactPanel } from "./contact";
import MagneticText from "./magneticText";
import ThemeToggle from "./themeToggle";

// after: 글자보다 조금 아래·오른쪽을 눌러도 되게 넓힌 투명 영역 (글자 높이는 18px뿐)
const ITEM =
  "inline-block pl-10 border-l border-ink relative after:absolute after:left-0 after:-right-4 after:top-0 after:h-9";

export default function Nav() {
  return (
    <>
      <ol className="hidden lg:flex w-full fixed z-20 text-[0.8rem] invert-dark">
        <li className="fixed top-0 lg:left-4 xl:left-20 z-20 pointer-events-none">
          <ContactButton />
        </li>
        <li className="fixed top-0 left-[20%]">
          <Link href="/about" className={ITEM}><MagneticText>About</MagneticText></Link>
        </li>
        <li className="fixed top-0 right-4">
          <Link href='/works' className={ITEM}><MagneticText>Works</MagneticText></Link>
          {/* Works 세로선 왼쪽 */}
          <ThemeToggle className="absolute right-full mr-10 top-0 w-10 h-full after:absolute after:inset-x-0 after:top-0 after:h-9" />
        </li>
      </ol>
      {/* 폼은 메뉴의 반전 효과가 섞이지 않게 메뉴 밖에 (Contact 글자 바로 아래) */}
      <div className="hidden lg:block fixed top-0 lg:left-4 xl:left-20 z-20 pt-[calc(1lh+0.5rem)] pointer-events-none text-[0.8rem]">
        <ContactPanel />
      </div>
    </>
  );
}
