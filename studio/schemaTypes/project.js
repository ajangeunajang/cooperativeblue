import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  orderings: [orderRankOrdering],
  fields: [
    // 프로젝트 목록에서 끌어서 정한 순서 (메인·Works 순서)
    orderRankField({ type: "project" }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      description: "주소용 영문 이름",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "year", title: "Year", type: "number" }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "Client work", value: "client" },
          { title: "Personal work", value: "personal" },
          { title: "Exhibition", value: "exhibition" },
        ],
      },
      initialValue: "client",
    }),
    defineField({
      name: "client",
      title: "Client",
      type: "string",
      hidden: ({ document }) => document?.kind !== "client",
    }),
    defineField({
      name: "exhibition",
      title: "Exhibition / Venue",
      description: "전시명, 장소 등",
      type: "string",
      hidden: ({ document }) => document?.kind !== "exhibition",
    }),
    defineField({
      name: "link",
      title: "Website",
      description: "있으면 상세 페이지에 링크로 나옴 (https://...)",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "array",
      of: [{ type: "string" }],
      options: {
        layout: "grid",
        list: [
          { title: "Graphic Design", value: "graphic" },
          { title: "Visual Identity", value: "identity" },
          { title: "Editorial Design", value: "editorial" },
          { title: "Web Design", value: "web" },
          { title: "Brand Design", value: "brand" },
          { title: "Web Development", value: "webdev" },
          { title: "Motion Graphic", value: "motion" },
          { title: "Exhibition", value: "exhibition" },
          { title: "Performance", value: "performance" },
        ],
      },
    }),
    defineField({
      name: "descriptionKo",
      title: "Description (KO)",
      description: "국립현대무용단 지역상생프로젝트 «코레오커넥션 2026»을 위한 키비주얼 및 공연 아이덴티티 디자인을 진행했습니다.  «» 〈〉 ‘’ “”",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "descriptionEn",
      title: "Description (EN)",
      description: "We designed the key visual and performance identity for «Choreo Connection 2026», a regional partnership project by the Korea National Contemporary Dance Company.  «» 〈〉 ‘’ “”",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "media",
      title: "Media",
      description: "썸네일을 끌어서 순서 변경. 'Works에 보이기'를 체크한 항목이 Works에 나옴 (없으면 첫 번째)",
      type: "array",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          type: "image",
          title: "Image",
          fields: [
            defineField({ name: "featured", title: "Works에 보이기", type: "boolean", initialValue: false }),
            defineField({ name: "rounded", title: "라운딩", description: "모서리를 둥글게", type: "boolean", initialValue: false }),
            defineField({ name: "shadow", title: "그림자", description: "아주 은은한 그림자", type: "boolean", initialValue: false }),
            defineField({ name: "shadowStrong", title: "그림자 (Strong)", description: "더 넓고 진한 그림자: 배경과 비슷한 밝은 이미지 구분용", type: "boolean", initialValue: false }),
            defineField({ name: "multiply", title: "Multiply", description: "곱하기 효과: 흰 부분이 배경색에 섞임", type: "boolean", initialValue: false }),
            defineField({ name: "small", title: "메인에서 80%로 작게", description: "로고에 가려지지 않게 메인에서만 작게, 가운데에", type: "boolean", initialValue: false }),
          ],
        }),
        defineArrayMember({ type: "video" }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      title: "title",
      kind: "kind",
      client: "client",
      exhibition: "exhibition",
      year: "year",
      first: "media.0",
      firstPoster: "media.0.poster",
    },
    prepare: ({ title, kind, client, exhibition, year, first, firstPoster }) => ({
      title,
      subtitle: [
        { client, personal: "Personal", exhibition: exhibition || "Exhibition" }[kind] ?? client,
        year,
      ]
        .filter(Boolean)
        .join(" · "),
      media: first?._type === "video" ? firstPoster : first,
    }),
  },
});
