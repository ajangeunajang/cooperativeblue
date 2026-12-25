// 메인·상세·Works 미디어 공통

// '라운딩' 체크 시 모서리 (모바일 가로형·정사각형 8px, 세로형 12px / 데스크톱은 모두 16px)
const ROUNDED = "rounded-lg lg:rounded-2xl";
const ROUNDED_PORTRAIT = "rounded-xl lg:rounded-2xl";

// '그림자' 체크 시 아주 은은한 그림자
export const SHADOW = "shadow-[0_2px_16px_rgba(0,0,0,0.08)]";

// '그림자 (Strong)' 체크 시 더 넓고 진한 그림자 (켜면 은은한 그림자 대신 이것)
export const SHADOW_STRONG = "shadow-[0_8px_40px_rgba(0,0,0,0.2)]";

// 'Multiply' 체크 시 곱하기(mix-blend-multiply): 흰 부분이 배경색에 섞임
export const MULTIPLY = "mix-blend-multiply";
// 라운딩·그림자·Multiply 체크에 따른 클래스
export const mediaLook = ({ width, height, rounded, shadow, shadowStrong, multiply }) =>
  [rounded && (height > width ? ROUNDED_PORTRAIT : ROUNDED), shadowStrong ? SHADOW_STRONG : shadow && SHADOW, multiply && MULTIPLY].filter(Boolean).join(" ");

// 미디어를 원본 해상도와 상관없이 상자(containerType: size)에 비율대로 꽉 맞춤
// → 라운딩이 실제 보이는 모서리에 적용됨. 크기 정보가 없으면(포스터 없는 영상 등) 상자 가득 object-contain
export function fitMedia({ width, height, rounded, shadow, shadowStrong, multiply }, align = "object-top") {
  if (!width || !height) return { className: `w-full h-full object-contain ${align}`, style: undefined };
  return {
    className: mediaLook({ width, height, rounded, shadow, shadowStrong, multiply }),
    style: {
      width: `min(100cqw, calc(100cqh * ${width / height}))`,
      height: "auto",
      aspectRatio: `${width} / ${height}`,
    },
  };
}

// fitMedia를 쓰는 미디어를 감싸는 상자
export const FIT_BOX = { containerType: "size" };

// 반전 글자 (모바일 Prev / Next, 하단 메뉴 공통)
// ink-invert(globals.css): difference로 겹치면 배경 위에서 정확히 사이트 글자색, 이미지 위에선 이미지에 따라 바뀜
export const INVERT_BLUE = "text-ink-invert mix-blend-difference";

// 모바일 상세: 좌우 누르는 영역에 Prev / Next 글자 (PC는 커서가 대신 보여줌)
export const ARROW_TEXT = `flex items-center text-[0.8rem] ${INVERT_BLUE} lg:mix-blend-normal`;
