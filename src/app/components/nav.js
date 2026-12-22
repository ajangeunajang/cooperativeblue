import Link from "next/link";
import Contact from "./contact";

export default function Nav() {
  return (
    <ol className="hidden lg:flex w-full fixed z-20 text-[0.8rem]">
      <li className="fixed top-0 lg:left-4 xl:left-20 z-20 pointer-events-none">
        <Contact />
      </li>
      <li className="fixed top-0 left-[20%]">
        <Link href="/about" className="inline-block pl-10 border-l border-[#00386C]">About</Link>
      </li>
      <li className="fixed top-0 right-4">
        <Link href='/works' className="inline-block pl-10 border-l border-[#00386C]">Works</Link>
      </li>
    </ol>
  );
}
