export function pageMeta(title: string, description: string) {
  const t = `${title} | SIM'S TV`;
  return [
    { title: t },
    { name: "description", content: description },
    { property: "og:title", content: t },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: "/logo-simstv.png" },
    { property: "og:site_name", content: "SIM'S TV" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
