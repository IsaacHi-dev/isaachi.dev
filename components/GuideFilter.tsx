"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/content";

type Item = { slug: string; href: string; n?: string; title: string; description: string; minutes: number; run?: string; source?: string; topics: string[] };
type Labels = { filter: string; all: string; count: string; noMatch: string; min: string; free: string };

/** Guide list with topic chips. Without JavaScript every guide is listed. */
export default function GuideFilter({ items, topics, labels }: { lang: Lang; items: Item[]; topics: { id: string; label: string }[]; labels: Labels }) {
  const [topic, setTopic] = useState("all");
  const shown = items.filter((i) => topic === "all" || i.topics.includes(topic));
  const chips = [{ id: "all", label: labels.all, n: items.length }, ...topics.map((t) => ({ ...t, n: items.filter((i) => i.topics.includes(t.id)).length }))];
  return (
    <>
      <div className="filter">
        <div role="group" aria-label={labels.filter} className="chips-row">
          {chips.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={topic === c.id} onClick={() => setTopic(c.id)}>
              {c.label} <span>{c.n}</span>
            </button>
          ))}
        </div>
        <p className="meta" role="status">{labels.count.replace("{n}", String(shown.length))}</p>
      </div>
      {shown.length === 0 ? (
        <p className="notice">{labels.noMatch}</p>
      ) : (
        <ol className="exp-list">
          {shown.map((i) => (
            <li key={i.slug}>
              <Link className="card exp" href={i.href}>
                <span className="exp-main">
                  <span className="meta">{i.n && <b>{i.n}</b>}{i.n && " · "}{i.minutes} {labels.min} · {labels.free}{i.source && <> · {i.source}</>}</span>
                  <span className="card-title">{i.title}</span>
                  <span className="card-text">{i.description}</span>
                </span>
                {i.run && <code className="cmd exp-cmd">$ {i.run}</code>}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
