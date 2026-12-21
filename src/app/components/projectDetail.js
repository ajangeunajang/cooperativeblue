import Link from "next/link";
import { CATEGORY_LABELS } from "../data/projects";
import BackToWorks from "./backToWorks";
import Footer from "./footer";
import { DirectionLink } from "./pageDirection";
import ProjectCarousel from "./projectCarousel";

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
    // 데스크톱: 스크롤 없이 한 화면에 (왼쪽 정보 / 오른쪽 캐러셀), 모바일: 위아래로 쌓고 스크롤
    <div className="lg:h-full lg:grid lg:grid-cols-[15rem_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-12">
      {/* 닫기(X): 오른쪽 위, 메뉴와 내용 사이 */}
      <BackToWorks className="absolute right-4 top-9 lg:top-11" />

      {/* 프로젝트 정보: 설명이 길면 이 영역 안에서만 스크롤 */}
      <aside className="mb-10 lg:mb-0 lg:col-start-1 lg:row-start-1 lg:min-h-0 lg:overflow-y-auto scrollbar-hidden">
        {/* 제목 바로 아래 연도, 클라이언트·전시명, 키워드 (사이 여백 없이) */}
        <div className="mb-6">
          <h1>{project.title}</h1>
          {project.year && <p>{project.year}</p>}
          {credit && <p>{credit}</p>}
          {/* 카테고리: 누르면 Works에서 해당 카테고리만 */}
          {project.category?.length > 0 && (
            <ul className="flex flex-wrap gap-x-3">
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
        {project.descriptionKo && <p className="mb-4 whitespace-pre-line">{project.descriptionKo}</p>}
        {project.descriptionEn && <p className="mb-4 whitespace-pre-line">{project.descriptionEn}</p>}
        {/* 웹사이트 링크: 설명 아래, 새 탭에서 열림, 주소는 도메인만 보여줌 */}
        {project.link && (
          <p className="mb-4">
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              {displayHost(project.link)} <span className="font-[Inter]">↗</span>
            </a>
          </p>
        )}
      </aside>

      {/* 미디어: Sanity에서 정한 순서대로 캐러셀 (남은 높이를 꽉 채움) */}
      <div className="lg:col-start-2 lg:row-start-1 lg:min-h-0">
        <ProjectCarousel media={project.media} title={project.title} />
      </div>

      {/* 이전 / 다음 프로젝트: 데스크톱에선 이미지 칸 폭 안에 (왼쪽 끝 / 오른쪽 끝), 위에 1px 구분선
          모바일에선 처음부터 보이도록 화면 아래에 붙어 있다가(sticky), 끝까지 내리면 제자리에 */}
      <nav className="sticky bottom-0 z-[1] mt-10 pt-2 pb-8 bg-[#e9e9e9] border-t border-[#00386C] lg:static lg:mt-6 lg:pb-0 lg:bg-transparent lg:col-start-2 lg:row-start-2 flex justify-between gap-6">
        {prev ? (
          <DirectionLink direction="prev" hard={!inSheet} href={`/works/${prev.slug}`}>
            <span className="font-[Inter]">↖</span> Prev:
            <br />
            {prev.title}
          </DirectionLink>
        ) : (
          <span />
        )}
        {next && (
          <DirectionLink direction="next" hard={!inSheet} href={`/works/${next.slug}`} className="text-right">
            Next: <span className="font-[Inter]">↗</span>
            <br />
            {next.title}
          </DirectionLink>
        )}
      </nav>

      {/* 푸터: 데스크톱에선 왼쪽 설명 칸 안, 이전/다음과 같은 줄 / 모바일에선 그 아래 (간격은 이전/다음의 pb-8)
          (데스크톱에선 구분선 없이 이전/다음 글자와 높이만 맞춤: 투명 선 + 같은 여백) */}
      <Footer inline className="lg:mt-6 lg:pt-2 lg:border-t lg:border-transparent lg:col-start-1 lg:row-start-2" />
    </div>
  );
}
