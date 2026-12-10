import type { Metadata, Viewport } from "next";
import { Martian_Mono, Red_Hat_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { content, langs, site, type Lang } from "@/lib/content";
import "../globals.css";

const display = Martian_Mono({ subsets: ["latin"], variable: "--display", axes: ["wdth"] });
const body = Red_Hat_Mono({ subsets: ["latin"], variable: "--body" });

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#020705", colorScheme: "dark" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = content[lang as Lang];
  if (!t) return {};
  const other = langs.find((l) => l !== lang)!;
  // Defaults for the home (learning) page; other pages override title, description, alternates and openGraph.
  return {
    metadataBase: new URL(site),
    title: t.learn.title,
    description: t.learn.description,
    authors: [{ name: "Isaac Henrique", url: site }],
    alternates: { canonical: `/${lang}`, languages: { "pt-BR": "/pt", en: "/en", "x-default": "/pt" } },
    openGraph: {
      type: "website",
      url: `/${lang}`,
      siteName: "isaachi.dev",
      title: t.learn.title,
      description: t.learn.description,
      locale: t.ogLocale,
      alternateLocale: [content[other].ogLocale],
    },
    twitter: { card: "summary_large_image", title: t.learn.title, description: t.learn.description },
    robots: { index: true, follow: true },
  };
}

export default async function Layout({ children, params }: Props & { children: React.ReactNode }) {
  const t = content[(await params).lang as Lang];
  if (!t) notFound();
  return (
    <html lang={t.htmlLang} className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
