import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helix } from "../components/Brand";
import { Icon } from "../components/icons";
import { PaperCard } from "../components/Papers";
import { ErrorBox, Spinner } from "../components/ui";
import { agriTopics, bioinfoTopics, biotechTopics } from "../data/content";
import { databases, software } from "../data/directories";
import { api } from "../services/api";
import type { Paper } from "../utils/bio";

const featured = [
  ["/dna-analyzer", "DNA Sequence Analyzer", "GC content, composition, complement, transcription."],
  ["/orf-finder", "ORF Finder", "Six-frame open reading frames with translations."],
  ["/blast", "NCBI BLAST", "Submit searches to NCBI and read the hits here."],
  ["/pubmed", "PubMed", "Search real literature by keyword, author and year."],
  ["/plant-scanner", "Plant Disease Scanner", "Photo-based identification and disease suggestions."],
  ["/alignment", "Pairwise Alignment", "Global and local alignment with custom scoring."],
];

export default function Home() {
  const [papers, setPapers] = useState<Paper[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    api.pubmed({ q: "plant genomics[Title/Abstract] AND crop[Title/Abstract]", author: "", page: 1, page_size: 3 })
      .then((r) => setPapers(r.articles)).catch((e: Error) => setErr(e.message));
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <Helix className="pointer-events-none absolute -right-6 top-0 hidden h-full w-72 opacity-80 sm:block lg:w-96" />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-28">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">Where Biotechnology Meets Intelligent Discovery</h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">Explore biological systems, decode genomic information, discover scientific knowledge, and advance agricultural innovation with AgriNext.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tools" className="btn bg-emerald-500 text-navy-950 hover:bg-emerald-400">Explore Scientific Tools<ArrowRight size={16} /></Link>
            <Link to="/databases" className="btn border border-white/30 hover:bg-white/10">Discover Databases</Link>
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-4 text-sm">
            {[[`${software.length}`, "software directories"], [`${databases.length}`, "biological databases"], ["8", "live tools"]].map(([n, l]) => (
              <div key={l}><dt className="font-display text-3xl font-bold text-emerald-400">{n}</dt><dd className="text-slate-400">{l}</dd></div>))}
          </dl>
        </div>
      </section>

      <div className="page space-y-16">
        <section>
          <h2 className="text-2xl font-bold">Featured scientific tools</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(([to, t, d]) => (
              <li key={to}><Link to={to} className="card block h-full p-5 hover:border-accent"><h3 className="text-lg font-bold">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></Link></li>))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold">The science behind AgriNext</h2>
          <p className="mt-2 max-w-2xl text-mute">Ten areas that connect the lab bench to the field.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {biotechTopics.map((t) => (
              <li key={t.title}><Link to="/biotechnology" className="card flex h-full flex-col gap-2 p-4 hover:border-accent"><Icon name={t.icon} size={20} className="text-accent" /><span className="font-semibold leading-tight">{t.title}</span></Link></li>))}
          </ul>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-xl font-bold">Bioinformatics</h2>
            <ul className="mt-3 space-y-2 text-sm">{bioinfoTopics.map((t) => <li key={t.title}><b>{t.title}.</b> <span className="text-mute">{t.summary}</span></li>)}</ul>
            <Link to="/bioinformatics" className="mt-4 inline-block text-sm font-semibold text-accent">Read more</Link>
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-bold">Agriculture and plant science</h2>
            <ul className="mt-3 space-y-2 text-sm">{agriTopics.slice(0, 5).map((t) => <li key={t.title}><b>{t.title}.</b> <span className="text-mute">{t.summary}</span></li>)}</ul>
            <Link to="/agriculture" className="mt-4 inline-block text-sm font-semibold text-accent">Read more</Link>
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between gap-4"><h2 className="text-2xl font-bold">Latest research from PubMed</h2><Link to="/library" className="text-sm font-semibold text-accent">Open Research Library</Link></div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {papers?.map((p) => <PaperCard key={p.pmid} p={p} />)}
          </div>
          {!papers && !err && <Spinner label="Loading live PubMed results…" />}
          <ErrorBox message={err} />
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 card p-6">
            <h2 className="text-xl font-bold">About AgriNext</h2>
            <p className="mt-2 text-sm text-mute">AgriNext brings analysis tools, databases and literature for biotechnology, bioinformatics and plant science into one portal. Results come from open-source code (Biopython) and official services (NCBI, EBI, Plant.id). Nothing is simulated.</p>
            <Link to="/about" className="mt-3 inline-block text-sm font-semibold text-accent">Mission and objectives</Link>
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-bold">Project Developer</h2>
            <p className="mt-2 text-sm">Khushi Pagar and Nikhil Gosavi</p>
            <p className="text-sm text-mute">AgriNext Team</p>
          </div>
        </section>
      </div>
    </>
  );
}
