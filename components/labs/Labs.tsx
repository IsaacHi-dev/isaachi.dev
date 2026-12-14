import TemperatureDemo from "@/components/TemperatureDemo";
import type { Lang } from "@/lib/content";
import AgentDemo from "./AgentDemo";
import MemoryDemo from "./MemoryDemo";
import QuantDemo from "./QuantDemo";
import ThresholdDemo from "./ThresholdDemo";
import TopPDemo from "./TopPDemo";

/** `<!-- demo:NAME -->` markers in a post body, by name. An unknown name fails the build instead of vanishing. */
const labs: Record<string, (lang: Lang) => React.ReactNode> = {
  temperatura: (lang) => <TemperatureDemo lang={lang} />,
  "top-p": () => <TopPDemo />,
  quantizacao: () => <QuantDemo />,
  memoria: () => <MemoryDemo />,
  agente: () => <AgentDemo />,
  limiar: () => <ThresholdDemo />,
};

export function Lab({ name, lang, where }: { name: string; lang: Lang; where: string }) {
  const lab = labs[name];
  if (!lab) throw new Error(`${where}: unknown demo "${name}". Known: ${Object.keys(labs).join(", ")}`);
  return lab(lang);
}
