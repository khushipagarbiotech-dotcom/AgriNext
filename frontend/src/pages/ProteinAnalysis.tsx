import { useState } from "react";
import { Bar, ErrorBox, FileToText, PageHeader, Spinner, Stat } from "../components/ui";
import { api } from "../services/api";
import { useRun } from "../utils/useRun";

const ex = ">example\nMKTAYIAKQRQISFVKSHFSRQLEERLGLIEVQAPILSRVGDGTQDNLSGAEKAVQVKVKALPDAQFEVV";

export default function ProteinAnalysis() {
  const [seq, setSeq] = useState("");
  const { data, err, loading, run } = useRun(api.protein);
  return (
    <div className="page">
      <PageHeader title="Protein Analysis" subtitle="Physicochemical properties computed with Biopython's ProtParam." />
      <div className="card p-5">
        <label className="label" htmlFor="p">Protein sequence or FASTA</label>
        <textarea id="p" className="input h-36 font-mono" value={seq} onChange={(e) => setSeq(e.target.value)} placeholder={ex} />
        <div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary" disabled={loading || !seq.trim()} onClick={() => run(seq)}>Analyze</button><FileToText onText={setSeq} /><button className="btn-ghost" onClick={() => setSeq(ex)}>Load example</button></div>
      </div>
      <ErrorBox message={err} />{loading && <Spinner label="Analyzing…" />}
      {data && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <Stat label="Length" value={`${data.length} aa`} /><Stat label="Mol. weight" value={`${data.molecular_weight.toLocaleString()} Da`} />
            <Stat label="Theoretical pI" value={data.isoelectric_point} /><Stat label="Instability index" value={data.instability_index} hint={data.stable ? "Predicted stable (< 40)" : "Predicted unstable (≥ 40)"} />
            <Stat label="GRAVY" value={data.gravy} hint={data.gravy > 0 ? "Hydrophobic overall" : "Hydrophilic overall"} /><Stat label="Aromaticity" value={data.aromaticity} />
          </div>
          <section className="card p-5">
            <h2 className="font-bold">Amino acid composition</h2>
            <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {Object.entries(data.composition).map(([aa, v]) => (
                <li key={aa} className="grid grid-cols-[1.5rem_1fr_7rem] items-center gap-3 text-sm"><b>{aa}</b><Bar percent={v.percent * 4} /><span>{v.count} ({v.percent}%)</span></li>))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
