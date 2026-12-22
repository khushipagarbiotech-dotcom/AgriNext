import { useState } from "react";
import { AlignView } from "../components/AlignView";
import { ErrorBox, PageHeader, Spinner, Stat } from "../components/ui";
import { api } from "../services/api";
import { useRun } from "../utils/useRun";

export default function Alignment() {
  const [a, setA] = useState(""), [b, setB] = useState(""), [mode, setMode] = useState("global"), [kind, setKind] = useState("dna");
  const [match, setMatch] = useState(2), [mm, setMm] = useState(-1), [go, setGo] = useState(-2), [ge, setGe] = useState(-0.5);
  const { data, err, loading, run } = useRun(api.align);
  return (
    <div className="page">
      <PageHeader title="Pairwise Sequence Alignment" subtitle="Global (Needleman–Wunsch) or local (Smith–Waterman) alignment with Biopython's PairwiseAligner." />
      <div className="card p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label" htmlFor="a">Sequence A</label><textarea id="a" className="input h-28 font-mono" value={a} onChange={(e) => setA(e.target.value)} /></div>
          <div><label className="label" htmlFor="b">Sequence B</label><textarea id="b" className="input h-28 font-mono" value={b} onChange={(e) => setB(e.target.value)} /></div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div><label className="label" htmlFor="md">Mode</label><select id="md" className="input" value={mode} onChange={(e) => setMode(e.target.value)}><option value="global">Global</option><option value="local">Local</option></select></div>
          <div><label className="label" htmlFor="k">Type</label><select id="k" className="input" value={kind} onChange={(e) => setKind(e.target.value)}><option value="dna">DNA</option><option value="protein">Protein (BLOSUM62)</option></select></div>
          {kind === "dna" && <><div><label className="label" htmlFor="ma">Match</label><input id="ma" type="number" step="0.5" className="input" value={match} onChange={(e) => setMatch(Number(e.target.value))} /></div>
            <div><label className="label" htmlFor="mi">Mismatch</label><input id="mi" type="number" step="0.5" className="input" value={mm} onChange={(e) => setMm(Number(e.target.value))} /></div></>}
          <div><label className="label" htmlFor="go">Gap open</label><input id="go" type="number" step="0.5" className="input" value={go} onChange={(e) => setGo(Number(e.target.value))} /></div>
          <div><label className="label" htmlFor="ge">Gap extend</label><input id="ge" type="number" step="0.5" className="input" value={ge} onChange={(e) => setGe(Number(e.target.value))} /></div>
        </div>
        <div className="mt-4 flex gap-2"><button className="btn-primary" disabled={loading || !a.trim() || !b.trim()} onClick={() => run({ sequence_a: a, sequence_b: b, mode, kind, match, mismatch: mm, gap_open: go, gap_extend: ge })}>Align</button>
          <button className="btn-ghost" onClick={() => { setA("GATTACAGATTACA"); setB("GCATGCTGATTACA"); setKind("dna"); }}>Load example</button></div>
      </div>
      <ErrorBox message={err} />{loading && <Spinner label="Aligning…" />}
      {data && (
        <div className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-4"><Stat label="Score" value={data.score} /><Stat label="Identity" value={`${data.identity_percent}%`} hint={`${data.matches}/${data.length}`} /><Stat label="Gaps" value={data.gaps} /><Stat label="Alignment length" value={data.length} /></div>
          <AlignView rows={[{ label: "A", seq: data.aligned_a }, { label: "", seq: data.midline }, { label: "B", seq: data.aligned_b }]} />
          <p className="text-xs text-mute">| identical · . mismatch · gap in either sequence is blank.</p>
        </div>
      )}
    </div>
  );
}
