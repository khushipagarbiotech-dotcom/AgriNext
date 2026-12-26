export function downloadText(filename: string, text: string, mime = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function wrapFasta(header: string, seq: string, width = 70) {
  const lines = seq.match(new RegExp(`.{1,${width}}`, "g")) ?? [];
  return `>${header}\n${lines.join("\n")}\n`;
}

export type Paper = { pmid: string; title: string; abstract: string; authors: string[]; journal: string; year: string; doi: string | null; volume?: string | null; issue?: string | null; pages?: string | null; pubmed_url: string; doi_url: string | null };

export function toBibtex(p: Paper) {
  const key = `${(p.authors[0] ?? "anon").split(" ")[0]}${p.year}${p.pmid}`;
  return `@article{${key},\n  title = {${p.title}},\n  author = {${p.authors.join(" and ")}},\n  journal = {${p.journal}},\n  year = {${p.year}},\n${p.volume ? `  volume = {${p.volume}},\n` : ""}${p.pages ? `  pages = {${p.pages}},\n` : ""}${p.doi ? `  doi = {${p.doi}},\n` : ""}  note = {PMID: ${p.pmid}}\n}`;
}

export function toRis(p: Paper) {
  return ["TY  - JOUR", `TI  - ${p.title}`, ...p.authors.map((a) => `AU  - ${a}`), `JO  - ${p.journal}`, `PY  - ${p.year}`,
    p.volume ? `VL  - ${p.volume}` : "", p.issue ? `IS  - ${p.issue}` : "", p.pages ? `SP  - ${p.pages}` : "", p.doi ? `DO  - ${p.doi}` : "",
    `AN  - ${p.pmid}`, `UR  - ${p.pubmed_url}`, "ER  - "].filter(Boolean).join("\n");
}

export function toApa(p: Paper) {
  const au = p.authors.length > 6 ? `${p.authors.slice(0, 6).join(", ")}, et al.` : p.authors.join(", ");
  return `${au} (${p.year}). ${p.title} ${p.journal}${p.volume ? `, ${p.volume}` : ""}${p.issue ? `(${p.issue})` : ""}${p.pages ? `, ${p.pages}` : ""}.${p.doi ? ` https://doi.org/${p.doi}` : ` ${p.pubmed_url}`}`;
}
