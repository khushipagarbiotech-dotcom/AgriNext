export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#0A2036" />
      <path d="M21 11c0 14 22 14 22 29s-22 14-22 14" fill="none" stroke="#34D3A6" strokeWidth="5" strokeLinecap="round" />
      <path d="M43 11c0 14-22 14-22 29s22 14 22 14" fill="none" stroke="#5CE1E6" strokeWidth="5" strokeLinecap="round" opacity=".9" />
      <path d="M26 24h12M24 40h16" stroke="#F4F9F7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// The memorable element: a double helix whose rungs are the four DNA bases.
export function Helix({ className = "" }: { className?: string }) {
  const period = 120, count = 12, base = ["#34D3A6", "#5CE1E6", "#F4C95D", "#F2788C"];
  const rungs = [] as JSX.Element[];
  for (let i = 0; i < count * 2; i++) {
    const y = i * (period / 12);
    const phase = (i / 12) * Math.PI * 2;
    const x1 = 100 + Math.sin(phase) * 70, x2 = 100 - Math.sin(phase) * 70;
    const depth = Math.cos(phase);
    rungs.push(
      <g key={i} opacity={0.45 + 0.55 * ((depth + 1) / 2)}>
        <line x1={x1} y1={y} x2={100} y2={y} stroke={base[i % 4]} strokeWidth="3" strokeLinecap="round" />
        <line x1={100} y1={y} x2={x2} y2={y} stroke={base[(i + 2) % 4]} strokeWidth="3" strokeLinecap="round" />
        <circle cx={x1} cy={y} r="5" fill="#34D3A6" /><circle cx={x2} cy={y} r="5" fill="#5CE1E6" />
      </g>
    );
  }
  return (
    <svg viewBox="0 0 200 480" className={className} aria-hidden="true" role="presentation">
      <g style={{ animation: "helix-shift 9s linear infinite" }}>{rungs}</g>
    </svg>
  );
}
