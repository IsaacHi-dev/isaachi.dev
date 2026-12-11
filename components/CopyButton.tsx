"use client";

import { useState } from "react";

/** Copies `text` and says so for a moment. */
export default function CopyButton({ text, label, done, className = "copy-btn" }: { text: string; label: string; done: string; className?: string }) {
  const [ok, setOk] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setOk(true);
      setTimeout(() => setOk(false), 1800);
    } catch {
      setOk(false);
    }
  }
  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {ok ? done : label}
    </button>
  );
}
