"use client";

import { useState } from "react";
import { contact, content, type Lang } from "@/lib/content";

export default function CopyEmail({ lang }: { lang: Lang }) {
  const t = content[lang].copy;
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setStatus(t.done);
    } catch {
      setStatus(`${t.fail} ${contact.email}`);
    }
  }

  return (
    <span className="copy">
      <button type="button" className="btn" onClick={copy}>{t.action}</button>
      <span role="status">{status}</span>
    </span>
  );
}
