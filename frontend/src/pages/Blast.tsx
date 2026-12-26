import { useEffect, useState } from "react";
import { AlignView } from "../components/AlignView";
import { ErrorBox, ExtLink, FileToText, Notice, PageHeader, Spinner } from "../components/ui";
import { api, type BlastResults } from "../services/api";
import { usePoll } from "../utils/usePoll";

const programs: [string, string][] = [["blastn", "BLASTN — nucleotide vs nucleotide"], ["blastp", "BLASTP — protein vs protein"], ["blastx", "BLASTX — translated nucleotide vs protein"], ["tblastn", "TBLASTN — protein vs translated nucleotide"], ["tblastx", "TBLASTX — translated vs translated"]];

export default function Blast() {
  const [seq, setSeq] = useState(""), [program, setProgram] = useState("blastn"), [db, setDb] = useState("nt");
  const [opts, setOpts] = useState<Record<string, string[]>>({});
  const [evalue, setEvalue] = useState(10), [hits, setHits] = useState(10);
  const [rid, setRid] = useState<string | null>(null), [status, setStatus] = useState<string | null>(null), [started, setStarted] = useState(0);
  const [res, setRes] = useState<BlastResults | null>(null), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [estimated, setEstimated] = useState<number | null>(null);

  useEffect(() => { api.blastOptions().then(setOpts).catch(() => setOpts({ blastn: ["nt"], blastp: ["nr"], blastx: ["nr"], tblastn: ["nt"], tblastx: ["nt"] })); }, []);
  useEffect(() => { if (opts[program] && !opts[program].includes(db)) setDb(opts[program][0]); }, [program, opts, db]);
  useEffect(() => { if (!rid || res) return; const t = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000); return () => clearInterval(t); }, [rid, res, started]);

  const submit = async () => {
    setErr(null); setRes(null); setBusy(true); setStatus(null);
    try { const r = await api.blastSubmit({ program, database: db, sequence: seq, evalue, hitlist_size: hits }); setRid(r.rid);setEstimated(r.estimated_seconds); setStatus("WAITING"); setStarted(Date.now()); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  usePoll(!!rid && !res && status === "WAITING", 60000, async () => {
    try {
      const s = (await api.blastStatus(rid!)).status; setStatus(s);
      if (s === "READY") { setRes(await api.blastResults(rid!)); return true; }
      return s !== "WAITING";
    } catch (e) { setErr((e as Error).message); setStatus("ERROR"); return true; }
  });

  return (
    <div className="page">
      <PageHeader title="NCBI BLAST" subtitle="Searches are sent to the NCBI BLAST web service. Jobs queue at NCBI, so results can take from under a minute to several minutes." official={{ label: "Open NCBI BLAST", url: "https://blast.ncbi.nlm.nih.gov/Blast.cgi" }} />
      <Notice>NCBI limits usage: please submit one search at a time and avoid repeated polling of the same job. Large databases such as <code>nt</code> and <code>nr</code> are slower.</Notice>
      <div className="card p-5">
        <label className="label" htmlFor="q">Query sequence (FASTA or raw)</label>
        <textarea id="q" className="input h-36 font-mono" value={seq} onChange={(e) => setSeq(e.target.value)} />
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2"><label className="label" htmlFor="pr">Program</label><select id="pr" className="input" value={program} onChange={(e) => setProgram(e.target.value)}>{programs.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className="label" htmlFor="db">Database</label><select id="db" className="input" value={db} onChange={(e) => setDb(e.target.value)}>{(opts[program] ?? [db]).map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className="label" htmlFor="ev">E-value</label><input id="ev" type="number" min={0} step="any" className="input" value={evalue} onChange={(e) => setEvalue(Number(e.target.value))} /></div>
        </div>
        <div className="mt-4 flex gap-2"><button className="btn-primary" disabled={busy || seq.trim().length < 10 || (!!rid && !res && status === "WAITING")} onClick={submit}>Run BLAST</button><FileToText onText={setSeq} /></div>
      </div>
      <ErrorBox message={err} />
      {rid && (
        <div className="card mt-6 p-5 text-sm">
          <div>
  <b>Job ID (RID):</b> <code>{rid}</code> · <b>Status:</b> {status}
  {status === "WAITING" && (
    <>
      {` · ${elapsed}s elapsed`}
      {estimated !== null && ` · NCBI initial estimate: ${estimated}s`}
      {" · Checking every 60 s"}
    </>
  )}
</div>
          {status === "WAITING" && <Spinner label="Waiting for NCBI…" />}
          {status === "NO_HITS" && <p className="mt-2">NCBI reports no significant hits for this query.</p>}
          {status === "FAILED" && <p className="mt-2">NCBI reported that the job failed.</p>}
          {status === "UNKNOWN" && <p className="mt-2">NCBI no longer knows this job (they are kept for about 24 hours).</p>}
          <ExtLink href={`https://blast.ncbi.nlm.nih.gov/Blast.cgi?CMD=Get&RID=${rid}`} className="btn-ghost mt-3 inline-flex">View this job on NCBI</ExtLink>
        </div>
      )}
      {res && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-bold">{res.hit_count} hit(s) · {res.program?.toUpperCase()} vs {res.database} · query {res.query_length} letters</h2>
          <div className="space-y-4">
            {res.hits.map((h, i) => (
              <details key={h.id + i} className="card p-4" open={i === 0}>
<summary className="cursor-pointer font-semibold">
  {h.description || h.accession}
  <span className="ml-2 text-sm font-normal text-mute">
    {h.accession} · {h.length}
    · best E {h.hsps[0]?.evalue.toExponential(1)}
    · {h.hsps[0]?.identity_percent}% identity
    · Alignment {h.hsps[0]?.align_len} bp
    · Query coverage {res.query_length ? (((h.hsps[0]?.query_to - h.hsps[0]?.query_from + 1) / res.query_length) * 100).toFixed(1) : 0}%
    · Gaps {h.hsps[0]?.gaps}
  </span>
</summary>
                {h.url && <ExtLink href={h.url} className="btn-ghost mt-3 inline-flex !py-1.5">{h.accession} at NCBI</ExtLink>}
                {h.hsps.slice(0, 2).map((p, j) => (
                  <div key={j} className="mt-3">
                    <p className="mb-1 text-xs text-mute">Bit score {p.bit_score} · identity {p.identity}/{p.align_len} · gaps {p.gaps} · query {p.query_from}–{p.query_to} · subject {p.hit_from}–{p.hit_to}</p>
                    <AlignView rows={[{ label: "Query", seq: p.query }, { label: "", seq: p.midline }, { label: "Sbjct", seq: p.subject }]} />
                  </div>))}
              </details>))}
          </div>
        </section>
      )}
    </div>
  );
}
