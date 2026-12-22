import { Download } from "lucide-react";
import { useState } from "react";
import { ErrorBox, FileToText, PageHeader, Spinner } from "../components/ui";
import { api } from "../services/api";
import { downloadText, wrapFasta } from "../utils/bio";
import { useRun } from "../utils/useRun";

export default function OrfFinder() {
  const [seq, setSeq] = useState(""), [min, setMin] = useState(30), [alt, setAlt] = useState(false), [table, setTable] = useState(1);
  const { data, err, loading, run } = useRun(api.orf);
  return (
    <div className="page">
      <PageHeader title="ORF Finder" subtitle="Detect open reading frames in all six frames and translate them." />
      <div className="card p-5">
        <label className="label" htmlFor="s">DNA sequence or FASTA</label>
        <textarea id="s" className="input h-40 font-mono" value={seq} onChange={(e) => setSeq(e.target.value)} />
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="m">Minimum length (aa)</label><input id="m" type="number" min={1} className="input" value={min} onChange={(e) => setMin(Number(e.target.value))} /></div>
          <div><label className="label" htmlFor="t">Genetic code (NCBI table)</label><select id="t" className="input" value={table} onChange={(e) => setTable(Number(e.target.value))}><option value={1}>1 – Standard</option><option value={11}>11 – Bacterial/plastid</option><option value={4}>4 – Mold/protozoan mito.</option><option value={2}>2 – Vertebrate mito.</option></select></div>
          <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={alt} onChange={(e) => setAlt(e.target.checked)} />Also allow GTG and TTG starts</label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2"><button className="btn-primary" disabled={loading || !seq.trim()} onClick={() => run(seq, min, alt, table)}>Find ORFs</button><FileToText onText={setSeq} /></div>
      </div>
      <ErrorBox message={err} />{loading && <Spinner label="Scanning six frames…" />}
      {data && (
        <section className="mt-6">
          <p className="mb-3 text-sm text-mute">{data.count} ORF(s) in {data.sequence_length} bp{data.count > 500 ? " (showing the 500 longest)" : ""}. Positions are 1-based on the forward strand.</p>
          {data.count === 0 && <p>No ORFs of at least {min} aa. Lower the minimum length.</p>}
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-accent/10"><tr>{["Strand", "Frame", "Start", "End", "nt", "aa", "Start", "Stop", ""].map((h, i) => <th key={i} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {data.orfs.map((o, i) => (
                  <tr key={i} className="border-t border-line align-top">
                    <td className="px-3 py-2">{o.strand}</td><td className="px-3 py-2">{o.frame}</td><td className="px-3 py-2">{o.start}</td><td className="px-3 py-2">{o.end}</td>
                    <td className="px-3 py-2">{o.length_nt}</td><td className="px-3 py-2">{o.length_aa}</td><td className="px-3 py-2">{o.start_codon}</td><td className="px-3 py-2">{o.stop_codon ?? "none (runs off end)"}</td>
                    <td className="px-3 py-2"><details><summary className="cursor-pointer text-accent">Protein</summary><p className="mono-out mt-2 max-w-md">{o.protein}</p>
                      <button className="btn-ghost mt-2 !py-1" onClick={() => downloadText(`orf_${i + 1}.faa`, wrapFasta(`ORF${i + 1}_strand${o.strand}_frame${o.frame}_${o.start}-${o.end}`, o.protein))}><Download size={12} />FASTA</button></details></td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
