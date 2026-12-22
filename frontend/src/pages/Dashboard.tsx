import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Stat, PageHeader } from "../components/ui";
import { databases, resources, software } from "../data/directories";
import { api, type Status } from "../services/api";
import { useBookmarks } from "../utils/storage";

export default function Dashboard() {
  const [s, setS] = useState<Status | null>(null);
  const [down, setDown] = useState(false);
  const { items } = useBookmarks();
  useEffect(() => { api.status().then(setS).catch(() => setDown(true)); }, []);
  const dot = (ok: boolean | undefined) => <span className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden="true" />;
  return (
    <div className="page">
      <PageHeader title="Dashboard" subtitle="Your workspace at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Saved papers" value={items.length} hint="stored in this browser" />
        <Stat label="Software directory" value={software.length} />
        <Stat label="Databases" value={databases.length} />
        <Stat label="Resource links" value={resources.length} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-lg font-bold">Service status</h2>
          {down ? <p className="mt-3 text-sm">The AgriNext API is not reachable. Start the backend (see QUICKSTART.md).</p> : !s ? <p className="mt-3 text-sm text-mute">Checking…</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2">{dot(true)} Local tools (DNA, ORF, protein, alignment)</li>
              <li className="flex items-center gap-2">{dot(s.pubmed)} PubMed search</li>
              <li className="flex items-center gap-2">{dot(s.blast)} NCBI BLAST</li>
              <li className="flex items-center gap-2">{dot(s.clustalo)} Clustal Omega {!s.clustalo && <span className="text-mute">(needs EBI_EMAIL)</span>}</li>
              <li className="flex items-center gap-2">{dot(s.plant_id)} Plant disease scanner {!s.plant_id && <span className="text-mute">(needs PLANT_ID_API_KEY)</span>}</li>
            </ul>)}
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-bold">Quick launch</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[["/dna-analyzer", "DNA"], ["/orf-finder", "ORFs"], ["/protein-analysis", "Protein"], ["/alignment", "Align"], ["/blast", "BLAST"], ["/clustal-omega", "Clustal"], ["/pubmed", "PubMed"], ["/plant-scanner", "Scanner"], ["/library", "Library"]].map(([to, l]) => <Link key={to} to={to} className="btn-ghost">{l}</Link>)}
          </div>
        </section>
      </div>
    </div>
  );
}
