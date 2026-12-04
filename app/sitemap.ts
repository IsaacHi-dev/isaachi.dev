import type { MetadataRoute } from "next";
import { langs, site } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return langs.map((lang) => ({
    url: `${site}/${lang}`,
    changeFrequency: "monthly",
    priority: lang === "pt" ? 1 : 0.9,
    alternates: { languages: { "pt-BR": `${site}/pt`, en: `${site}/en` } },
  }));
}
