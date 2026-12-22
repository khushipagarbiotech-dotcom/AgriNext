import { Link } from "react-router-dom";
import Directory from "../components/Directory";
import { PageHeader } from "../components/ui";
import { databases, software } from "../data/directories";

export function ScientificTools() {
  return (
    <div className="page">
      <PageHeader title="Scientific tools" subtitle="Run common analyses on AgriNext, or open the official site of the standard bioinformatics software." />
      <h2 className="mb-3 text-xl font-bold">Run on AgriNext</h2>
      <ul className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["/dna-analyzer", "DNA Sequence Analyzer"], ["/orf-finder", "ORF Finder"], ["/protein-analysis", "Protein Analysis"], ["/alignment", "Pairwise Alignment"], ["/blast", "NCBI BLAST"], ["/clustal-omega", "Clustal Omega"], ["/pubmed", "PubMed Search"], ["/plant-scanner", "Plant Disease Scanner"]].map(([to, l]) => (
          <li key={to}><Link to={to} className="card block p-4 font-semibold hover:border-accent">{l}</Link></li>))}
      </ul>
      <h2 className="mb-3 text-xl font-bold">Bioinformatics software directory</h2>
      <Directory entries={software} />
    </div>
  );
}

export function Databases() {
  return (
    <div className="page">
      <PageHeader title="Biological databases" subtitle="Sequence, protein, genomics, literature and plant databases. Each card opens the official site." />
      <Directory entries={databases} showPurpose />
    </div>
  );
}
