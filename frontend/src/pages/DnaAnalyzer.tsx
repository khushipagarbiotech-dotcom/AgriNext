import { Download } from "lucide-react";
import { useState } from "react";
import { ErrorBox, FileToText, PageHeader, Bar, Spinner, Stat } from "../components/ui";
import { api } from "../services/api";
import { downloadText, wrapFasta } from "../utils/bio";
import { useRun } from "../utils/useRun";

const colors: Record<string, string> = { A: "bg-emerald-500", C: "bg-cyan-400", G: "bg-amber-400", T: "bg-rose-400" };

export default function DnaAnalyzer() {
  const [seq, setSeq] = useState("");
  const { data, err, loading, run } = useRun(api.dna);
  return (
    <div className="page">
      <PageHeader title="DNA Sequence Analyzer" subtitle="Validate a DNA sequence and compute composition, complement, reverse complement and transcription." />
      <div className="card p-5">
        <label className="label" htmlFor="seq">Sequence or FASTA</label>
        <textarea id="seq" className="input h-40 font-mono" value={seq} onChange={(e) => setSeq(e.target.value)} placeholder={">example\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG"} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-primary" disabled={loading || !seq.trim()} onClick={() => run(seq)}>Analyze</button>
          <FileToText onText={setSeq} />
          <button className="btn-ghost" onClick={() => setSeq(">example\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG")}>Load example</button>
        </div>
      </div>
      <ErrorBox message={err} />{loading && <Spinner label="Analyzing…" />}
      {data && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Length" value={`${data.length} bp`} /><Stat label="GC content" value={`${data.gc_content}%`} /><Stat label="AT content" value={`${data.at_content}%`} />
          </div>
          <section className="card p-5">
            <h2 className="font-bold">Nucleotide composition</h2>
            <ul className="mt-3 space-y-3">
              {Object.entries(data.composition).map(([b, v]) => (
                <li key={b} className="grid grid-cols-[2rem_1fr_9rem] items-center gap-3 text-sm"><b>{b}</b><Bar percent={v.percent} color={colors[b]} /><span>{v.count} ({v.percent}%)</span></li>))}
            </ul>
          </section>
          {([["Complement (3′→5′ pairing)", data.complement], ["Reverse complement (5′→3′)", data.reverse_complement], ["Transcription (mRNA)", data.transcription]] as const).map(([t, s]) => (
            <section key={t} className="card p-5">
              <div className="flex items-center justify-between gap-2"><h2 className="font-bold">{t}</h2>
                <button className="btn-ghost !py-1.5" onClick={() => downloadText(`${t.split(" ")[0].toLowerCase()}.fasta`, wrapFasta(`${data.header}_${t.split(" ")[0].toLowerCase()}`, s))}><Download size={14} />FASTA</button></div>
              <p className="mono-out mt-3">{s}</p>
            </section>))}
          <button className="btn-ghost" onClick={() => downloadText("sequence.fasta", wrapFasta(data.header, data.sequence))}><Download size={16} />Download input as FASTA</button>
        </div>
      )}
    </div>
  );
}
