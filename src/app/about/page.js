import Link from "next/link";
import CopyEmail from "../components/copyEmail";
import Footer from "../components/footer";

export const metadata = {
  title: "About — (cooperative) Blue",
};

export default function AboutPage() {
  return (
    <main className="min-h-dvh flex flex-col px-4 pt-16 lg:pt-20 pb-16 lg:pb-4 text-[0.8rem]">
      <p>
        Graphic + Web + Design
        <br />
        based in Seoul and Daejeon, KR
      </p>
      <div className="ml-[2em]">
        <CopyEmail />
        <Link href="https://www.instagram.com/cooperativeblue/">
          <span className="font-[Inter]">↗</span> instagram
        </Link>
      </div>

      <Footer inline className="mt-auto pt-10" />
    </main>
  );
}
