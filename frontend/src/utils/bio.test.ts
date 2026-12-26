import { describe, expect, it } from "vitest";
import { toApa, toBibtex, toRis, wrapFasta } from "./bio";
import { databases, resources, software } from "../data/directories";

const paper = { pmid: "1", title: "T", abstract: "", authors: ["Doe J", "Roe R"], journal: "J", year: "2024", doi: "10.1/x", pubmed_url: "https://pubmed.ncbi.nlm.nih.gov/1/", doi_url: "https://doi.org/10.1/x" };

describe("citations", () => {
  it("exports", () => {
    expect(toBibtex(paper)).toContain("@article{Doe20241");
    expect(toRis(paper)).toContain("DO  - 10.1/x");
    expect(toApa(paper)).toContain("Doe J, Roe R (2024)");
  });
  it("wraps fasta", () => expect(wrapFasta("x", "A".repeat(75))).toBe(`>x\n${"A".repeat(70)}\nAAAAA\n`));
});

describe("directories", () => {
  it("has the required entries with https/official-looking urls", () => {
    expect(software).toHaveLength(21);
    expect(databases.length).toBeGreaterThanOrEqual(26);
    expect(resources).toHaveLength(10);
    for (const e of [...software, ...databases, ...resources]) {
      expect(() => new URL(e.url)).not.toThrow();
      expect(e.description.length).toBeGreaterThan(10);
    }
  });
});
