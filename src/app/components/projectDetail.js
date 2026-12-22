import Link from "next/link";
import { CATEGORY_LABELS } from "../data/projects";
import BackToWorks from "./backToWorks";
import Footer from "./footer";
import { DirectionLink } from "./pageDirection";
import ProjectCarousel from "./projectCarousel";
import TightPunctuation from "./tightPunctuation";

// https://www.example.com/path → example.com/path
function displayHost(url) {
  try {
    const { hostname, pathname } = new URL(url);
    return hostname.replace(/^www\./, "") + pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
}

// 프로젝트 상세 내용 (전체 페이지와 Works 위 시트에서 함께 사용)
// inSheet: 시트 안에서는 이전/다음 이동이 기록을 쌓지 않아 닫으면 바로 목록으로
//          전체 페이지에서는 일반 페이지 이동
export default function ProjectDetail({ project, prev, next, inSheet = false }) {
  // 클라이언트 작업은 클라이언트명, 전시는 전시명, 개인 작업은 "Personal work"
  const credit =
    project.kind === "personal"
      ? "Personal work"
      : project.kind === "exhibition"
        ? project.exhibition
        : project.client;

  return (
    // 데스크톱: 스크롤 없이 한 화면에 (왼쪽 정보 / 오른쪽 캐러셀)
    // 모바일: 위아래로 쌓고 스크롤 — 제목·키워드 → 이미지 → 설명 → 이전/다음 → 푸터 (order로 순서)
    <div className="flex flex-col lg:h-full lg:grid lg:grid-cols-[18rem_1fr] lg:grid-rows-[1fr_auto_auto] lg:gap-x-12">
      {/* 닫기(X): 오른쪽 위, 메뉴와 내용 사이 */}
      <BackToWorks className="absolute right-4 top-9 lg:top-11" />

      {/* 프로젝트 정보: 설명이 길면 이 영역 안에서만 스크롤
          모바일에선 상자 없이(contents) 안의 두 덩어리가 따로 놓임: 제목 쪽은 이미지 위, 설명 쪽은 이미지 아래 */}
      <aside className="contents lg:block lg:col-start-1 lg:row-start-1 lg:min-h-0 lg:overflow-y-auto scrollbar-hidden">
        {/* 제목 바로 아래 연도, 클라이언트·전시명, 키워드 (사이 여백 없이) */}
        <div className="order-1 lg:mb-6">
          <h1>{project.title}</h1>
          {project.year && <p>{project.year}</p>}
          {credit && <p>{credit}</p>}
          {/* 카테고리: 한 줄에 하나씩, 왼쪽으로 두 글자 들여 씀, 누르면 Works에서 해당 카테고리만 */}
          {project.category?.length > 0 && (
            <ul className="pl-[2em]">
              {project.category.map((c) => (
                <li key={c}>
                  <Link href={`/works?category=${c}`}>
                    {CATEGORY_LABELS[c] ?? c} <span className="font-[Inter]">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* 설명: 하나도 없으면 빈 여백이 생기지 않게 상자째 생략 */}
        {(project.descriptionKo || project.descriptionEn || project.link) && (
          <div className="order-3 mt-10 lg:mt-0">
            {project.descriptionKo && <p className="mb-4 whitespace-pre-line"><TightPunctuation>{project.descriptionKo}</TightPunctuation></p>}
            {project.descriptionEn && <p className="mb-4 whitespace-pre-line"><TightPunctuation>{project.descriptionEn}</TightPunctuation></p>}
            {/* 웹사이트 링크: 설명 아래, 새 탭에서 열림, 주소는 도메인만 보여줌 */}
            {project.link && (
              <p className="mb-4">
                <a href={project.link} target="_blank" rel="noopener noreferrer">
                  {displayHost(project.link)} <span className="font-[Inter]">↗</span>
                </a>
              </p>
            )}
          </div>
        )}
      </aside>

      {/* 미디어: Sanity에서 정한 순서대로 캐러셀 (남은 높이를 꽉 채움) */}
      <div className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:min-h-0">
        <ProjectCarousel media={project.media} title={project.title} />
      </div>

      {/* 이전 / 다음 프로젝트: 위에 1px 구분선
          모바일: 설명 아래, 왼쪽 끝 / 오른쪽 끝 · 데스크톱: 왼쪽 칸 아래(copyright 위)에 위아래로 쌓음 */}
      <nav className="cursor-white order-4 mt-6 pt-2 border-t border-ink lg:col-start-1 lg:row-start-2 flex justify-between gap-6 lg:flex-col lg:justify-start lg:gap-[1lh]">
        {prev ? (
          <DirectionLink direction="prev" hard={!inSheet} href={`/works/${prev.slug}`}>
            <span className="font-[Inter]">↖</span> Prev:
            <br />
            {prev.title}
          </DirectionLink>
        ) : (
          // 이전이 없을 때 모바일에서 다음을 오른쪽 끝에 두기 위한 빈 자리
          <span className="lg:hidden" />
        )}
        {next && (
          <DirectionLink direction="next" hard={!inSheet} href={`/works/${next.slug}`} className="text-right lg:text-left">
            Next: <span className="font-[Inter]">↗</span>
            <br />
            {next.title}
          </DirectionLink>
        )}
      </nav>

      {/* 푸터: 이전/다음 아래 (데스크톱에선 왼쪽 칸 맨 아래) */}
      <Footer inline twoLines className="order-5 mt-8 lg:mt-6 lg:col-start-1 lg:row-start-3" />
    </div>
  );
}
