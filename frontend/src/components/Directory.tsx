import { ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Entry } from "../data/directories";
import { CatIcon } from "./icons";

export default function Directory({ entries, showPurpose = false, label = "Open official website" }: { entries: Entry[]; showPurpose?: boolean; label?: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = useMemo(() => ["All", ...Array.from(new Set(entries.map((e) => e.category)))], [entries]);
  const shown = entries.filter((e) => (cat === "All" || e.category === cat) && `${e.name} ${e.description} ${e.category}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-3.5 text-mute" aria-hidden="true" />
          <input className="input pl-9" placeholder="Search by name, topic or category" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search directory" />
        </div>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${cat === c ? "border-emerald-600 bg-emerald-600 text-white" : "border-line hover:bg-accent/10"}`}>{c}</button>
        ))}
      </div>
      {shown.length === 0 && <p className="text-mute">Nothing matches “{q}”. Try a shorter term or choose All.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <li key={e.name + e.url}>
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="card group flex h-full flex-col p-5 transition-colors hover:border-accent">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-emerald-400"><CatIcon category={e.category} size={20} /></span>
                <div><h3 className="text-lg font-bold leading-tight">{e.name}</h3><span className="text-xs text-mute">{e.category}</span></div>
              </div>
              <p className="mt-3 flex-1 text-sm text-mute">{e.description}</p>
              {showPurpose && e.purpose && <p className="mt-2 text-sm"><span className="font-semibold">Purpose:</span> {e.purpose}</p>}
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">{label}<ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></span>
              <span className="mt-1 break-all text-xs text-mute">{e.url}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
