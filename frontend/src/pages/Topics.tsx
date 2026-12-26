import { PageHeader } from "../components/ui";
import TopicGrid from "../components/TopicGrid";
import { agriTopics, bioinfoTopics, biotechTopics } from "../data/content";
import { Link } from "react-router-dom";
import Directory from "../components/Directory";
import { resources } from "../data/directories";

export function Biotechnology() {
  return (
    <div className="page">
      <PageHeader title="Biotechnology" subtitle="The biological sciences and engineering methods behind modern medicine, food and agriculture." />
      <TopicGrid topics={biotechTopics} />
      <h2 className="mb-4 mt-12 text-2xl font-bold">Reagents, suppliers and journals</h2>
      <Directory entries={resources} label="Visit official site" />
    </div>
  );
}

export function Bioinformatics() {
  return (
    <div className="page">
      <PageHeader title="Bioinformatics" subtitle="Computational methods for reading, comparing and interpreting biological data." />
      <TopicGrid topics={bioinfoTopics} />
      <div className="card mt-10 p-6">
        <h2 className="text-xl font-bold">Try it on your own sequences</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {[["/dna-analyzer", "DNA Sequence Analyzer"], ["/orf-finder", "ORF Finder"], ["/protein-analysis", "Protein Analysis"], ["/alignment", "Sequence Alignment"], ["/blast", "NCBI BLAST"], ["/clustal-omega", "Clustal Omega"]].map(([to, l]) => <Link key={to} to={to} className="btn-ghost">{l}</Link>)}
        </div>
      </div>
    </div>
  );
}

const refs = [
  ["FAO — Plant production and protection", "https://www.fao.org/plant-production-protection/en"],
  ["CGIAR — Research for food systems", "https://www.cgiar.org/"],
  ["ICAR — Indian Council of Agricultural Research", "https://icar.org.in/"],
  ["IRRI — International Rice Research Institute", "https://www.irri.org/"],
  ["CIMMYT — Maize and wheat improvement", "https://www.cimmyt.org/"],
  ["APS — American Phytopathological Society", "https://www.apsnet.org/"],
];

export function Agriculture() {
  return (
    <div className="page">
      <PageHeader title="Agriculture and plant science" subtitle="From crop genomes to soil microbes — the science that feeds a growing population." />
      <TopicGrid topics={agriTopics} />
      <h2 className="mb-4 mt-12 text-2xl font-bold">Institutions and references</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {refs.map(([n, u]) => (
          <li key={u}><a className="card block p-4 hover:border-accent" href={u} target="_blank" rel="noopener noreferrer">{n}<span className="sr-only"> (opens in a new tab)</span></a></li>))}
      </ul>
      <p className="mt-6 text-sm text-mute">Looking for primary literature? Use the <Link className="underline" to="/library">Research Library</Link> — each category runs a live PubMed search.</p>
    </div>
  );
}
