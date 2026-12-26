import { Bookmark, BookmarkCheck, ChevronDown } from "lucide-react";
import { useState } from "react";
import { ExtLink } from "./ui";
import { useBookmarks } from "../utils/storage";
import type { Paper } from "../utils/bio";

export function PaperCard({ p }: { p: Paper }) {
  const { has, toggle } = useBookmarks();
  const [open, setOpen] = useState(false);
  const saved = has(p.pmid);
  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold leading-snug">{p.title}</h3>
        <button className="btn-ghost shrink-0 !px-2.5" onClick={() => toggle(p)} aria-pressed={saved} aria-label={saved ? "Remove bookmark" : "Save paper"}>
          {saved ? <BookmarkCheck size={18} className="text-accent" /> : <Bookmark size={18} />}
        </button>
      </div>
      <p className="mt-1 text-sm text-mute">{p.authors.slice(0, 6).join(", ")}{p.authors.length > 6 ? ", et al." : ""}</p>
      <p className="mt-1 text-sm"><em>{p.journal}</em> · {p.year} · PMID {p.pmid}{p.doi ? ` · DOI ${p.doi}` : ""}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <ExtLink href={p.pubmed_url} className="btn-ghost !py-1.5">PubMed</ExtLink>
        {p.doi_url && <ExtLink href={p.doi_url} className="btn-ghost !py-1.5">Publisher (DOI)</ExtLink>}
        <button className="btn-ghost !py-1.5" onClick={() => setOpen(!open)} aria-expanded={open}>Abstract<ChevronDown size={14} className={open ? "rotate-180" : ""} /></button>
      </div>
      {open && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{p.abstract || "No abstract is available for this record."}</p>}
    </article>
  );
}
