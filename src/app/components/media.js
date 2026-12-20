// 메인·상세·Works 미디어 공통

// '라운딩' 체크 시 모서리
export const ROUNDED = "rounded-2xl";

// 미디어를 원본 해상도와 상관없이 상자(containerType: size)에 비율대로 꽉 맞춤
// → 라운딩이 실제 보이는 모서리에 적용됨. 크기 정보가 없으면(포스터 없는 영상 등) 상자 가득 object-contain
export function fitMedia({ width, height, rounded }, align = "object-top") {
  const round = rounded ? ROUNDED : "";
  if (!width || !height) return { className: `w-full h-full object-contain ${align}`, style: undefined };
  return {
    className: round,
    style: {
      width: `min(100cqw, calc(100cqh * ${width / height}))`,
      height: "auto",
      aspectRatio: `${width} / ${height}`,
    },
  };
}

// fitMedia를 쓰는 미디어를 감싸는 상자
export const FIT_BOX = { containerType: "size" };
