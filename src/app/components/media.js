// 메인·상세·Works 미디어 공통

// '라운딩' 체크 시 모서리 (모바일 8px, 데스크톱 16px)
export const ROUNDED = "rounded-lg lg:rounded-2xl";

// '그림자' 체크 시 아주 은은한 그림자
export const SHADOW = "shadow-[0_2px_16px_rgba(0,0,0,0.08)]";

// 라운딩·그림자 체크에 따른 클래스
export const mediaLook = ({ rounded, shadow }) =>
  [rounded && ROUNDED, shadow && SHADOW].filter(Boolean).join(" ");

// 미디어를 원본 해상도와 상관없이 상자(containerType: size)에 비율대로 꽉 맞춤
// → 라운딩이 실제 보이는 모서리에 적용됨. 크기 정보가 없으면(포스터 없는 영상 등) 상자 가득 object-contain
export function fitMedia({ width, height, rounded, shadow }, align = "object-top") {
  if (!width || !height) return { className: `w-full h-full object-contain ${align}`, style: undefined };
  return {
    className: mediaLook({ rounded, shadow }),
    style: {
      width: `min(100cqw, calc(100cqh * ${width / height}))`,
      height: "auto",
      aspectRatio: `${width} / ${height}`,
    },
  };
}

// fitMedia를 쓰는 미디어를 감싸는 상자
export const FIT_BOX = { containerType: "size" };
