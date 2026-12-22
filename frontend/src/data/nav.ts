export type NavItem = { to: string; label: string };
export const navGroups: { title: string; items: NavItem[] }[] = [
  { title: "Explore", items: [
    { to: "/", label: "Home" }, { to: "/dashboard", label: "Dashboard" }, { to: "/biotechnology", label: "Biotechnology" },
    { to: "/bioinformatics", label: "Bioinformatics" }, { to: "/agriculture", label: "Agriculture" } ] },
  { title: "Resources", items: [
    { to: "/tools", label: "Scientific Tools" }, { to: "/databases", label: "Biological Databases" },
    { to: "/research", label: "Research" }, { to: "/library", label: "Research Library" } ] },
  { title: "Live tools", items: [
    { to: "/plant-scanner", label: "AI Plant Disease Scanner" }, { to: "/dna-analyzer", label: "DNA Sequence Analyzer" },
    { to: "/protein-analysis", label: "Protein Analysis" }, { to: "/orf-finder", label: "ORF Finder" },
    { to: "/alignment", label: "Sequence Alignment" }, { to: "/blast", label: "NCBI BLAST" },
    { to: "/clustal-omega", label: "Clustal Omega" }, { to: "/pubmed", label: "PubMed" } ] },
  { title: "AgriNext", items: [
    { to: "/about", label: "About AgriNext" }, { to: "/team", label: "Team" }, { to: "/contact", label: "Contact" }, { to: "/settings", label: "Settings" } ] },
];
export const allRoutes = navGroups.flatMap((g) => g.items.map((i) => i.to));
