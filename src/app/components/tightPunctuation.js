// 설명 글의 괄호·따옴표 빈칸을 당겨서 «»와 비슷한 간격으로 (글자와 줄바꿈은 그대로)
// 〈〉《》「」『』: 한글 서체에서 폭이 한 글자만큼이라 바깥쪽 절반이 빈칸 → 여는 괄호는 앞, 닫는 괄호는 뒤를 당김
// ‘’ “”: 영문이 고정폭 서체라 양옆이 비어 있음 → 양쪽을 당김 (Blue’s처럼 영문 사이의 ’는 고정폭 그대로)
const TIGHT = {
  ...Object.fromEntries([..."〈《「『"].map((mark) => [mark, "-ml-[0.48em]"])),
  ...Object.fromEntries([..."〉》」』"].map((mark) => [mark, "-mr-[0.48em]"])),
  "‘": "-mx-[0.13em]",
  "’": "-mx-[0.13em]",
  "“": "-mx-[0.04em]",
  "”": "-mx-[0.04em]",
};

export default function TightPunctuation({ children }) {
  return children.split(/([〈《「『〉》」』‘“”]|(?<![A-Za-z])’|’(?![A-Za-z]))/).map((part, i) =>
    // 홀수 번째가 괄호·따옴표
    i % 2 ? (
      <span key={i} className={TIGHT[part]}>
        {part}
      </span>
    ) : (
      part
    )
  );
}
