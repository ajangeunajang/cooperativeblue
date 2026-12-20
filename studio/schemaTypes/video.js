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
