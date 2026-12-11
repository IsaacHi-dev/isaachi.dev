"use client";

import { useEffect } from "react";

/** Adds a copy button to every highlighted code block rendered from Markdown. */
export default function CodeCopy({ label, done }: { label: string; done: string }) {
  useEffect(() => {
    const added: HTMLButtonElement[] = [];
    document.querySelectorAll<HTMLElement>(".prose figure.code").forEach((fig) => {
      const cap = fig.querySelector("figcaption");
      const code = fig.querySelector("pre");
      if (!cap || !code || cap.querySelector("button")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "copy-btn";
      b.textContent = label;
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code.innerText);
          b.textContent = done;
          setTimeout(() => (b.textContent = label), 1800);
        } catch {}
      });
      cap.append(b);
      added.push(b);
    });
    return () => added.forEach((b) => b.remove());
  }, [label, done]);
  return null;
}
