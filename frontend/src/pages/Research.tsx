import { Link } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { libraryCategories } from "../data/content";

export default function Research() {
  return (
    <div className="page">
      <PageHeader title="Research" subtitle="Active areas where biotechnology, computation and agriculture meet. Each topic opens a live literature search." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {libraryCategories.map((c) => (
          <li key={c.name}><Link to={`/library?cat=${encodeURIComponent(c.name)}`} className="card block h-full p-5 hover:border-accent"><h3 className="font-bold">{c.name}</h3><p className="mt-1 text-sm text-mute">Browse recent PubMed papers</p></Link></li>))}
      </ul>
      <div className="card mt-10 p-6">
        <h2 className="text-xl font-bold">Research workflow</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li>Find papers in the <Link className="underline" to="/library">Research Library</Link> or <Link className="underline" to="/pubmed">PubMed</Link>.</li>
          <li>Retrieve a gene or protein sequence from a <Link className="underline" to="/databases">database</Link>.</li>
          <li>Analyze it with the <Link className="underline" to="/dna-analyzer">DNA</Link>, <Link className="underline" to="/orf-finder">ORF</Link> and <Link className="underline" to="/protein-analysis">protein</Link> tools.</li>
          <li>Find homologs with <Link className="underline" to="/blast">BLAST</Link> and compare them with <Link className="underline" to="/clustal-omega">Clustal Omega</Link>.</li>
        </ol>
      </div>
    </div>
  );
}
