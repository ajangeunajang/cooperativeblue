import { Xanh_Mono } from "next/font/google";

import "./nanum-myeongjo.css";
import "./globals.css";
import Cursor from "./components/cursor";
import Header from "./components/header";
import Nav from "./components/nav";
import NavMobile from "./components/navMobile";

const xanhMono = Xanh_Mono({
  variable: "--font-xanh-mono",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

// 입력칸 포커스 시 iOS 자동 확대 방지 (iOS는 손가락 확대는 계속 허용)
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata = {
  metadataBase: new URL("https://www.cooperativeblue.kr"),
  title: "(cooperative) Blue",
  description: "Design + Graphic + Web",
  keywords: ["장은아", "전시디자인", "전시웹사이트", "전시", "그래픽", "웹개발", "웹", "그래픽디자이너", "그래픽디자인", "공연", "XR", "미디어아트", "AI", "디자인", "도록 디자인", "리플렛디자인", "한국예술종합학교", "디자이너", "협조적블루", "cooperative", "blue", "graphic", "design", "euna", "한예종", "현대무용", "공연", "씨어터", "무용", "퍼포먼스", "시각예술"],
  openGraph: {
    title: "(cooperative) Blue",
    description: "Design + Graphic + Web",
    images: [
      {
        url: "/img/og.jpg",
        width: 1200,
        height: 630,
        alt: "(cooperative) Blue — Graphic & Web Design Studio based in Seoul & Daejeon",
      },
    ],
  },
  // icon.svg: 밝은 탭에선 남색, 브라우저 다크 모드의 어두운 탭에선 밝은 블루
  // sizes "any"여야 favicon.ico(SVG를 못 쓰는 브라우저용)보다 먼저 쓰임
  icons: {
    icon: { url: "/icon.svg?v=1", type: "image/svg+xml", sizes: "any" },
    apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
};

// 저장해 둔 어두운 배경을 화면이 그려지기 전에 적용 (밝은 배경이 번쩍이지 않게)
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

// 새 버전을 배포하는 순간에 접속하면 예전 화면이 이미 사라진 파일(/_next/static)을 찾다가 오류 화면이 뜸
// → 사이트 파일을 못 받으면 스스로 새로고침 (바로, 3초 뒤, 6초 뒤까지 최대 3번. 1분 동안 문제없으면 횟수 초기화)
// 인터넷이 끊긴 경우는 새로고침하지 않음
const RELOAD_SCRIPT = `(function(){
var KEY="stale-reload",waiting=false;
function retry(){
  if(waiting||!navigator.onLine)return;
  try{
    var last=JSON.parse(sessionStorage.getItem(KEY)||"null"),now=Date.now();
    var count=last&&now-last.time<60000?last.count:0;
    if(count>=3)return;
    sessionStorage.setItem(KEY,JSON.stringify({count:count+1,time:now}));
    waiting=true;
    setTimeout(function(){location.reload()},count*3000);
  }catch(e){}
}
function isChunkError(e){return !!e&&(e.name==="ChunkLoadError"||/Loading (CSS )?chunk .+ failed/.test(e.message||""))}
addEventListener("error",function(e){
  var t=e.target,url=t&&(t.tagName==="SCRIPT"?t.src:t.tagName==="LINK"&&t.rel==="stylesheet"?t.href:"");
  if((url&&url.indexOf("/_next/static/")>-1)||isChunkError(e.error))retry();
},true);
addEventListener("unhandledrejection",function(e){if(isChunkError(e.reason))retry()});
// 이 코드보다 먼저 실패한 파일 (head의 CSS·스크립트)
var failed=performance.getEntriesByType("resource").some(function(r){return r.responseStatus>=400&&r.name.indexOf("/_next/static/")>-1});
var noStyle=[].some.call(document.querySelectorAll('link[rel="stylesheet"][href*="/_next/static/"]'),function(l){return !l.sheet});
if(failed||noStyle)retry();
})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={xanhMono.variable} suppressHydrationWarning>
      <body
        className={`text-ink scrollbar-hidden break-keep leading-snug font-[500] font-sans font-pretendard antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + RELOAD_SCRIPT }} />
        {/* 앞에 있는 서체 sans 가 적용됨.. */}
        {children}
        {/* 페이지를 이동해도 유지되도록 공통 레이아웃에 둠 (Contact 폼 상태 포함) */}
        <Header />
        <Nav />
        <NavMobile />
        <Cursor />
      </body>
    </html>
  );
}
