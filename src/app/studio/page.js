// cooperativeblue.kr/studio → Sanity Studio로 이동
// Studio 주소(sanity.studio)는 바로 Sanity 로그인으로 넘어가 og 이미지를 넣을 수 없어서, 공유용 주소를 따로 둠
// 서버 리다이렉트로 하면 미리보기 봇도 Sanity로 넘어가므로, 페이지를 준 뒤 브라우저에서 이동
const STUDIO_URL = "https://cooperativeblue.sanity.studio";
const title = "(cooperative) Blue Studio";

export const metadata = {
  title,
  description: "Design + Graphic + Web",
  robots: { index: false, follow: false }, // 검색에 나오지 않게
  openGraph: {
    title,
    description: "Design + Graphic + Web",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "(cooperative) Blue" }],
  },
};

export default function StudioRedirect() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 text-[0.8rem]">
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(STUDIO_URL)})` }} />
      {/* 자동으로 넘어가지 않을 때 누르는 링크 */}
      <a href={STUDIO_URL}>Studio ↗</a>
    </main>
  );
}
