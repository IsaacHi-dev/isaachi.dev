import type { Metadata, Viewport } from "next";
import { Martian_Mono, Red_Hat_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { content, langs, type Lang } from "@/lib/content";
import "../globals.css";

const display = Martian_Mono({ subsets: ["latin"], variable: "--display", axes: ["wdth"] });
const body = Red_Hat_Mono({ subsets: ["latin"], variable: "--body" });

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#020705", colorScheme: "dark" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = content[(await params).lang as Lang];
  if (!t) return {};
  const { lang } = await params;
  return {
    metadataBase: new URL("https://isaachi.dev"),
    title: t.title,
    description: t.summary,
    alternates: { canonical: `/${lang}`, languages: { "pt-BR": "/pt", en: "/en" } },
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
