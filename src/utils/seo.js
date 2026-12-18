/** Builds the head() metadata for a page. */
export function pageMeta(title, description, { index = true } = {}) {
  const fullTitle = `${title} | InterviewPrep AI`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(index ? [] : [{ name: "robots", content: "noindex" }]),
    ],
  };
}
