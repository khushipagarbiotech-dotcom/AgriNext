import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PaperCard } from "../components/Papers";
import { ErrorBox, PageHeader, Spinner } from "../components/ui";
import { libraryCategories } from "../data/content";
import { downloadText, toApa, toBibtex, toRis } from "../utils/bio";
import { useBookmarks } from "../utils/storage";
import { usePubmed } from "./PubMed";

export default function Library() {
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<"browse" | "saved">("browse");
  const [q, setQ] = useState("");
  const cat = params.get("cat") ?? libraryCategories[0].name;
  const { papers, total, loading, err, run } = usePubmed();
  const { items } = useBookmarks();
  const query = libraryCategories.find((c) => c.name === cat)?.query ?? "";

  useEffect(() => { if (tab === "browse") run({ q: q.trim() ? `(${query}) AND (${q.trim()})` : query, author: "", page: 1 }); /* eslint-disable-next-line */ }, [cat, tab]);

  const exp = (fmt: "bib" | "ris" | "apa") => {
    const txt = items.map(fmt === "bib" ? toBibtex : fmt === "ris" ? toRis : toApa).join("\n\n");
    downloadText(`agrinext-citations.${fmt === "bib" ? "bib" : fmt === "ris" ? "ris" : "txt"}`, txt);
  };

  return (
    <div className="page">
      <PageHeader title="Research Library" subtitle="Browse live PubMed results by category, save papers to this browser, and export citations." />
      <div className="mb-6 flex gap-2" role="tablist">
        <button role="tab" aria-selected={tab === "browse"} className={tab === "browse" ? "btn-primary" : "btn-ghost"} onClick={() => setTab("browse")}>Browse</button>
        <button role="tab" aria-selected={tab === "saved"} className={tab === "saved" ? "btn-primary" : "btn-ghost"} onClick={() => setTab("saved")}>Saved ({items.length})</button>
      </div>
      {tab === "browse" ? (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {libraryCategories.map((c) => <button key={c.name} aria-pressed={cat === c.name} onClick={() => setParams({ cat: c.name })} className={`rounded-full border px-3 py-1 text-sm ${cat === c.name ? "border-emerald-600 bg-emerald-600 text-white" : "border-line hover:bg-accent/10"}`}>{c.name}</button>)}
          </div>
          <form className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); run({ q: q.trim() ? `(${query}) AND (${q.trim()})` : query, author: "", page: 1 }); }}>
            <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Refine “${cat}” with extra keywords`} aria-label="Refine search" />
            <button className="btn-primary">Search</button>
          </form>
          <ErrorBox message={err} />{loading && <Spinner label="Loading from PubMed…" />}
          {total !== null && !loading && <p className="mb-4 text-sm text-mute">{total.toLocaleString()} matching papers (showing first 10)</p>}
          <div className="space-y-4">{papers.map((p) => <PaperCard key={p.pmid} p={p} />)}</div>
        </>
      ) : items.length === 0 ? (
        <p className="text-mute">No saved papers yet. Use the bookmark button on any paper in Browse.</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => exp("bib")}><Download size={16} />BibTeX</button>
            <button className="btn-ghost" onClick={() => exp("ris")}><Download size={16} />RIS</button>
            <button className="btn-ghost" onClick={() => exp("apa")}><Download size={16} />APA (text)</button>
          </div>
          <div className="space-y-4">{items.map((p) => <PaperCard key={p.pmid} p={p} />)}</div>
        </>
      )}
    </div>
  );
}
