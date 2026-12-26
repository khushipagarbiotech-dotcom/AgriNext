import { Download } from "lucide-react";
import { useState } from "react";
import { ErrorBox, ExtLink, FileToText, Notice, PageHeader, Spinner } from "../components/ui";
import { api } from "../services/api";
import { downloadText } from "../utils/bio";
import { usePoll } from "../utils/usePoll";

const colorOf = (c: string) => ({ A: "#34D3A6", C: "#5CE1E6", G: "#F4C95D", T: "#F2788C", U: "#F2788C" } as Record<string, string>)[c];

function ClustalView({ text }: { text: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-3 font-mono text-xs leading-5" aria-label="Alignment output">
      {text.split("\n").map((line, i) => {
        const m = line.match(/^(\S+\s+)([A-Za-z-]+)(.*)$/);
        if (!m || line.startsWith(" ") || line.startsWith("CLUSTAL")) return <div key={i}>{line || "\u00a0"}</div>;
        return <div key={i}>{m[1]}{m[2].split("").map((c, j) => <span key={j} style={{ color: colorOf(c.toUpperCase()) }}>{c}</span>)}{m[3]}</div>;
      })}
    </pre>
  );
}

export default function Clustal() {
  const [fasta, setFasta] = useState(""), [type, setType] = useState("dna");
  const [job, setJob] = useState<string | null>(null), [status, setStatus] = useState<string | null>(null);
  const [out, setOut] = useState<string | null>(null), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr(null); setOut(null); setBusy(true);
    try { const r = await api.clustalSubmit(fasta, type); setJob(r.job_id); setStatus("QUEUED"); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  usePoll(!!job && !out && (status === "QUEUED" || status === "RUNNING"), 5000, async () => {
    try {
      const s = (await api.clustalStatus(job!)).status; setStatus(s);
      if (s === "FINISHED") { setOut((await api.clustalResult(job!)).alignment); return true; }
      return s !== "QUEUED" && s !== "RUNNING";
    } catch (e) { setErr((e as Error).message); setStatus("ERROR"); return true; }
  });
  const active = status === "QUEUED" || status === "RUNNING";

  return (
    <div className="page">
      <PageHeader title="Clustal Omega" subtitle="Multiple sequence alignment run by the EMBL-EBI Job Dispatcher service." official={{ label: "Open Clustal Omega at EBI", url: "https://www.ebi.ac.uk/jdispatcher/msa/clustalo" }} />
      <Notice>This tool needs the server to have <code>EBI_EMAIL</code> set — EBI asks that every job carries a contact address. Provide at least two FASTA records.</Notice>
      <div className="card p-5">
        <label className="label" htmlFor="f">Multi-FASTA input</label>
        <textarea id="f" className="input h-44 font-mono" value={fasta} onChange={(e) => setFasta(e.target.value)} placeholder={">seq1\nATGGCC...\n>seq2\nATGGTC..."} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select aria-label="Sequence type" className="input !w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="dna">DNA</option><option value="protein">Protein</option></select>
          <button className="btn-primary" disabled={busy || active || fasta.trim().length < 10} onClick={submit}>Align</button><FileToText onText={setFasta} />
        </div>
      </div>
      <ErrorBox message={err} />
      {job && <p className="mt-4 text-sm"><b>Job:</b> <code>{job}</code> · <b>Status:</b> {status}</p>}
      {active && <Spinner label="Waiting for EBI…" />}
      {status === "FAILED" && <ErrorBox message="EBI reported that the alignment job failed. Check that the sequences are valid." />}
      {out && (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => downloadText("clustalo-alignment.aln", out)}><Download size={16} />Download .aln</button>
            <ExtLink href={`https://www.ebi.ac.uk/jdispatcher/msa/clustalo/${job}`} className="btn-ghost">View job at EBI</ExtLink></div>
          <ClustalView text={out} />
        </section>
      )}
    </div>
  );
}
