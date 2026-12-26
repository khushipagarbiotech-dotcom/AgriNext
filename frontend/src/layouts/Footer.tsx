import { Link } from "react-router-dom";
import { Logo } from "../components/Brand";

export default function Footer() {
  return (
    <footer className="mt-16 bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-8">
        <div>
          <div className="flex items-center gap-2">
            <Logo size={30} />
            <span className="font-display text-lg font-extrabold text-white">
              OmicsDB
            </span>
          </div>

          <p className="mt-3 text-sm">Developed by OmicsDB Team</p>
          <p className="text-sm">
            Project Developers: Khushi Pagar and Nikhil Gosavi
          </p>
          <p className="mt-2 text-sm">
            For queries and collaboration, visit our Contact page.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm"
        >
          {[
            ["/tools", "Scientific Tools"],
            ["/databases", "Databases"],
            ["/library", "Research Library"],
            ["/pubmed", "PubMed"],
            ["/about", "About"],
            ["/team", "Team"],
            ["/contact", "Contact"],
            ["/settings", "Settings"],
          ].map(([to, l]) => (
            <Link key={to} to={to} className="hover:text-white">
              {l}
            </Link>
          ))}
        </nav>

        <p className="text-xs leading-relaxed text-slate-400">
          Scientific disclaimer: OmicsDB is a research and educational
          resource. Computed results are for exploration and teaching, and
          should be confirmed with validated software and experiments.
          Plant disease suggestions are AI-generated and are not a substitute
          for diagnosis by a qualified agronomist or plant pathologist.
        </p>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        © 2026 OmicsDB Team
      </div>
    </footer>
  );
}