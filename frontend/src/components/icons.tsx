import * as L from "lucide-react";
import type { LucideProps } from "lucide-react";

const map: Record<string, React.ComponentType<LucideProps>> = {
  Dna: L.Dna, Network: L.Network, Atom: L.Atom, Scissors: L.Scissors, Sprout: L.Sprout, Wheat: L.Wheat, Bug: L.Bug, Cpu: L.Cpu,
  ScanLine: L.ScanLine, Brain: L.Brain, Binary: L.Binary, AlignLeft: L.AlignLeft, Layers: L.Layers, Database: L.Database,
  Microscope: L.Microscope, Mountain: L.Mountain, Recycle: L.Recycle, TrendingUp: L.TrendingUp, ShieldAlert: L.ShieldAlert,
};
export function Icon({ name, ...p }: { name: string } & LucideProps) {
  const C = map[name] ?? L.FlaskConical;
  return <C {...p} />;
}

const catIcon: Record<string, React.ComponentType<LucideProps>> = {
  "Sequence search": L.Search, "Multiple alignment": L.AlignJustify, "Analysis suite": L.Boxes, "Workflow platform": L.Workflow,
  Phylogenetics: L.GitBranch, "Protein resources": L.Atom, "Protein families": L.Shapes, "Alignment viewer": L.Eye,
  "Read alignment": L.Layers, "RNA-seq": L.Waves, "Quality control": L.BadgeCheck, "Genome visualization": L.Map,
  "R packages": L.Package, "Programming IDE": L.Code2, "Programming library": L.Terminal,
  Sequence: L.Dna, Protein: L.Atom, Genomics: L.Network, Literature: L.BookOpen, Plant: L.Sprout,
  Reagents: L.FlaskConical, Suppliers: L.Store, Journals: L.Newspaper,
};
export function CatIcon({ category, ...p }: { category: string } & LucideProps) {
  const C = catIcon[category] ?? L.FlaskConical;
  return <C {...p} />;
}
