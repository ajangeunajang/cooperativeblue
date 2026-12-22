import Link from "next/link";
import { ContactButton, ContactPanel } from "./contact";
import ThemeToggle from "./themeToggle";

export default function Nav() {
  return (
    <>
      <ol className="hidden lg:flex w-full fixed z-20 text-[0.8rem] invert-dark">
        <li className="fixed top-0 lg:left-4 xl:left-20 z-20 pointer-events-none">
          <ContactButton />
        </li>
        <li className="fixed top-0 left-[20%]">
          <Link href="/about" className="inline-block pl-10 border-l border-ink">About</Link>
        </li>
        <li className="fixed top-0 right-4">
          <Link href='/works' className="inline-block pl-10 border-l border-ink">Works</Link>
          {/* Works 세로선 왼쪽 */}
          <ThemeToggle className="absolute right-full mr-10 top-0 w-10 h-full" />
        </li>
      </ol>
      {/* 폼은 메뉴의 반전 효과가 섞이지 않게 메뉴 밖에 (Contact 글자 바로 아래) */}
      <div className="hidden lg:block fixed top-0 lg:left-4 xl:left-20 z-20 pt-[calc(1lh+0.5rem)] pointer-events-none text-[0.8rem]">
        <ContactPanel />
      </div>
    </>
  );
}
