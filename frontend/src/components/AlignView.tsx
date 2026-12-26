export function AlignView({ rows, width = 60 }: { rows: { label: string; seq: string }[]; width?: number }) {
  const len = Math.max(...rows.map((r) => r.seq.length));
  const blocks = [] as JSX.Element[];
  for (let i = 0; i < len; i += width) {
    blocks.push(
      <div key={i} className="mb-3">
        {rows.map((r) => <div key={r.label} className="whitespace-pre"><span className="inline-block w-20 text-mute">{r.label}</span>{r.seq.slice(i, i + width)}</div>)}
      </div>);
  }
  return <div className="overflow-x-auto rounded-xl border border-line bg-surface p-3 font-mono text-xs leading-5" role="img" aria-label="Sequence alignment">{blocks}</div>;
}
