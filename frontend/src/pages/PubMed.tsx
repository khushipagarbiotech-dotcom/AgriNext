import { Search } from "lucide-react";
import { useState } from "react";
import { PaperCard } from "../components/Papers";
import { ErrorBox, PageHeader, Spinner } from "../components/ui";
import { api } from "../services/api";
import type { Paper } from "../utils/bio";

export function usePubmed() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async (p: { q: string; author: string; year_from?: string; year_to?: string; page: number }) => {
    setLoading(true); setErr(null);
    try { const r = await api.pubmed(p); setPapers(r.articles); setTotal(r.total); }
    catch (e) { setErr((e as Error).message); setPapers([]); setTotal(null); }
    finally { setLoading(false); }
  };
  return { papers, total, loading, err, run };
}

export default function PubMed() {
  const [q, setQ] = useState(""), [author, setAuthor] = useState(""), [yf, setYf] = useState(""), [yt, setYt] = useState("");
  const [page, setPage] = useState(1);
  const { papers, total, loading, err, run } = usePubmed();
  const go = (pg: number) => { setPage(pg); run({ q, author, year_from: yf, year_to: yt, page: pg }); };
  return (
    <div className="page">
      <PageHeader title="PubMed search" subtitle="Live search of NCBI PubMed through E-utilities." official={{ label: "Open PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/" }} />
      <form className="card grid gap-4 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); go(1); }}>
        <div><label className="label" htmlFor="q">Keywords</label><input id="q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. rice blast resistance" /></div>
        <div><label className="label" htmlFor="au">Author</label><input id="au" className="input" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="e.g. Zhang Y" /></div>
        <div><label className="label" htmlFor="yf">Year from</label><input id="yf" className="input" inputMode="numeric" pattern="\d{4}" value={yf} onChange={(e) => setYf(e.target.value)} placeholder="2020" /></div>
        <div><label className="label" htmlFor="yt">Year to</label><input id="yt" className="input" inputMode="numeric" pattern="\d{4}" value={yt} onChange={(e) => setYt(e.target.value)} placeholder="2026" /></div>
        <div className="sm:col-span-2"><button className="btn-primary" disabled={loading || (!q.trim() && !author.trim())}><Search size={16} />Search PubMed</button></div>
      </form>
      <ErrorBox message={err} />
      {loading && <Spinner label="Searching PubMed…" />}
      {total !== null && !loading && (
        <div className="mt-6">
          <p className="mb-4 text-sm text-mute">{total.toLocaleString()} results · page {page}</p>
          {papers.length === 0 && <p>No articles matched. Try fewer keywords or a wider year range.</p>}
          <div className="space-y-4">{papers.map((p) => <PaperCard key={p.pmid} p={p} />)}</div>
          <div className="mt-6 flex gap-2">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
            <button className="btn-ghost" disabled={page * 10 >= total} onClick={() => go(page + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
