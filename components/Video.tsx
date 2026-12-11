"use client";

import { useState } from "react";
import { content, type Lang } from "@/lib/content";

/** YouTube video that loads only after a click, so the page stays light and nothing is tracked before that. */
export default function Video({ lang, id, title }: { lang: Lang; id: string; title: string }) {
  const l = content[lang].lab;
  const [on, setOn] = useState(false);
  return (
    <figure className="video">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" className="video-play" onClick={() => setOn(true)} aria-label={`${l.play}: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="play-dot" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
          </span>
          <span className="video-title">{title}</span>
        </button>
      )}
      <figcaption>{l.videoNote}</figcaption>
    </figure>
  );
}
