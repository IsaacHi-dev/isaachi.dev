import { content, contact, langs, stack, whatsapp, type Lang } from "@/lib/content";

export const sections = ["log", "projects", "stack", "contact"] as const;
export type Section = (typeof sections)[number];

export type Result =
  | { type: "text"; text: string; links?: { label: string; href: string }[] }
  | { type: "clear" }
  | { type: "goto"; hash: string; text: string }
  | { type: "lang"; lang: Lang };

export const commandNames = ["help", "ls", "cd", "cat", "pwd", "whoami", "echo", "date", "history", "uname", "clear", "lang", "exit"];

// Ignores case and accents, so "experiencia" matches "experiência".
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

function findSection(name: string) {
  const n = plain(name).replace(/^(~\/|\.\/)/, "").replace(/\/$/, "");
  return sections.find((id) => id === n || langs.some((l) => plain(content[l].nav[id]) === n));
}

export function targets(lang: Lang) {
  return [...sections.map((id) => `${content[lang].nav[id]}/`), ...content[lang].projects.map((p) => p.file)];
}

function show(lang: Lang, id: Section): Result {
  const t = content[lang];
  if (id === "log") return { type: "text", text: t.log.map((j) => `${j.when}  ${j.org}  ${j.role}`).join("\n") };
  if (id === "projects") return { type: "text", text: t.projects.map((p) => p.file).join("  ") };
  if (id === "stack") return { type: "text", text: stack.join("\n") };
  return {
    type: "text",
    text: "",
    links: [
      { label: "WhatsApp", href: whatsapp(lang) },
      { label: contact.email, href: `mailto:${contact.email}` },
      { label: "LinkedIn", href: contact.linkedin },
    ],
  };
}

export function run(lang: Lang, input: string, history: string[]): Result {
  const t = content[lang];
  const [first = "", ...args] = input.trim().split(/\s+/);
  const cmd = plain(first);
  const flags = args.filter((a) => a.startsWith("-"));
  const rest = args.filter((a) => !a.startsWith("-"));
  const arg = rest.join(" ");
  const text = (value: string): Result => ({ type: "text", text: value });
  const missing = (value: string) => text(`${cmd}: ${value}: No such file or directory`);

  if (cmd === "help" || cmd === "ajuda" || cmd === "man")
    return text("ls [dir]      cd <dir>     cat <file>\npwd           whoami       echo <text>\ndate          history      uname -a\nlang pt|en    clear        exit");
  if (cmd === "clear" || cmd === "limpar") return { type: "clear" };
  if (cmd === "pwd") return text("/home/visitor");
  if (cmd === "whoami") return text(`visitor\n# isaac: ${t.role}`);
  if (cmd === "echo") return text(args.join(" "));
  if (cmd === "date") return text(new Date().toString());
  if (cmd === "history") return text([...history, input].map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join("\n"));
  if (cmd === "uname") return text(flags.includes("-a") ? "Linux isaachi.dev web x86_64 GNU/Linux" : "Linux");
  if (cmd === "sudo") return text("visitor is not in the sudoers file.");
  if (cmd === "exit") return { type: "goto", hash: "#top", text: "logout" };
  if (cmd === "pt" || cmd === "en") return { type: "lang", lang: cmd };
  if (cmd === "lang") return arg === "pt" || arg === "en" ? { type: "lang", lang: arg } : text("usage: lang pt|en");

  if (cmd === "ls") {
    if (!arg || arg === "~" || arg === ".") return text(sections.map((id) => `${t.nav[id]}/`).join("  "));
    const id = findSection(arg);
    return id ? show(lang, id) : missing(arg);
  }
  if (cmd === "cd") {
    if (!arg || arg === "~" || arg === ".." || arg === "/") return { type: "goto", hash: "#top", text: "~" };
    const id = findSection(arg);
    return id ? { type: "goto", hash: `#${id}`, text: `~/${t.nav[id]}` } : missing(arg);
  }
  if (cmd === "cat") {
    if (!arg) return text("usage: cat <file>");
    const name = plain(arg).split("/").filter(Boolean).pop() ?? "";
    const p = t.projects.find((x) => x.file === name);
    if (p)
      return {
        type: "text",
        text: `${p.name} (${p.meta})\n${p.text}\n${p.tags.join(" · ")}`,
        links: [
          ...(p.url ? [{ label: t.site, href: p.url }] : []),
          ...(p.repo ? [{ label: t.code, href: p.repo }] : []),
        ],
      };
    return findSection(arg) ? text(`cat: ${arg}: Is a directory`) : missing(arg);
  }

  // A section name on its own also works.
  const id = findSection(input.trim());
  return id ? show(lang, id) : text(`${first}: ${t.term.unknown}`);
}
