"use client";

import Image from "next/image";
import { useState } from "react";

// 작업 사진: 다 받을 때까지 사진 자리에 스켈레톤(globals.css의 .skeleton)
// 다 받으면 스켈레톤을 지움 (배경이 투명한 PNG 뒤로 비치지 않게)
export default function MediaImage({ className = "", alt, ...props }) {
  const [loaded, setLoaded] = useState(false);
  const done = () => setLoaded(true);
  return <Image {...props} alt={alt} className={`${className} ${loaded ? "" : "skeleton"}`} onLoad={done} onError={done} />;
}
