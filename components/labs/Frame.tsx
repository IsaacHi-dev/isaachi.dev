import type { ReactNode } from "react";

/** Shared shell of the interactive labs inside the guides. The guides are in Portuguese, so the labs are too. */
export default function Frame({ title, sub, children, note }: { title: string; sub: ReactNode; children: ReactNode; note?: ReactNode }) {
  return (
    <figure className="demo">
      <figcaption>
        <span className="eyebrow">laboratório</span>
        <span className="demo-title">{title}</span>
        <span className="demo-sub">{sub}</span>
      </figcaption>
      {children}
      {note && <p className="demo-note" aria-live="polite">{note}</p>}
    </figure>
  );
}

/** Rounds half to even, like Python's format(), so a lab shows the same percent as the script above it. */
const even = (v: number, digits: number) => {
  const f = 10 ** digits;
  const x = v * f;
  const r = Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : Math.round(x);
  return r / f;
};

export const pct = (x: number, digits = 0) =>
  `${even(x * 100, digits).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;

export const num = (x: number, digits = 0) =>
  x.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
