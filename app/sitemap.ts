import type { MetadataRoute } from "next";
import { langs, site } from "@/lib/content";
import { getPosts } from "@/lib/posts";

const hreflang = { pt: "pt-BR", en: "en" } as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [];
  for (const path of ["", "/guias", "/career"])
    for (const lang of langs)
      pages.push({
        url: `${site}/${lang}${path}`,
        changeFrequency: path ? "monthly" : "weekly",
        priority: (path ? 0.8 : 1) - (lang === "en" ? 0.1 : 0),
        alternates: { languages: Object.fromEntries(langs.map((l) => [hreflang[l], `${site}/${l}${path}`])) },
      });
  for (const lang of langs)
    for (const post of getPosts(lang))
      pages.push({ url: `${site}/${lang}/posts/${post.slug}`, lastModified: post.date, changeFrequency: "yearly", priority: 0.7 });
  return pages;
}
