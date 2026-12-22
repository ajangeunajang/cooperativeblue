import { defineField, defineType } from "sanity";
import { VideoInput } from "./videoInput";

// 프로젝트 미디어 중 영상 (mp4 + 첫 장면 포스터, 포스터는 비어 있으면 자동 생성)
export const video = defineType({
  name: "video",
  title: "Video",
  type: "object",
  components: { input: VideoInput },
  fields: [
    defineField({
      name: "file",
      title: "Video (mp4)",
      type: "file",
      options: { accept: "video/mp4" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "poster",
      title: "Poster",
      description: "영상이 뜨기 전에 보여줄 첫 장면 이미지 (Works 썸네일로도 사용). 비워 두면 자동으로 만들어져요",
      type: "image",
    }),
    defineField({ name: "featured", title: "Works에 보이기", type: "boolean", initialValue: false }),
    defineField({ name: "rounded", title: "라운딩", description: "모서리를 둥글게", type: "boolean", initialValue: false }),
    defineField({ name: "shadow", title: "그림자", description: "아주 은은한 그림자", type: "boolean", initialValue: false }),
    defineField({ name: "shadowStrong", title: "그림자 (Strong)", description: "더 넓고 진한 그림자: 배경과 비슷한 밝은 이미지 구분용", type: "boolean", initialValue: false }),
    defineField({ name: "multiply", title: "Multiply", description: "곱하기 효과: 흰 부분이 배경색에 섞임", type: "boolean", initialValue: false }),
    defineField({ name: "small", title: "메인에서 80%로 작게", description: "로고에 가려지지 않게 메인에서만 작게, 가운데에", type: "boolean", initialValue: false }),
  ],
  preview: {
    select: { poster: "poster", filename: "file.asset.originalFilename", featured: "featured" },
    prepare: ({ poster, filename, featured }) => ({
      title: filename ?? "Video",
      subtitle: featured ? "Video · Works" : "Video",
      media: poster,
    }),
  },
});
