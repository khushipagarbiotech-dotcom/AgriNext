"""Pure bioinformatics utilities (no network). Used by the API and unit tests."""
from __future__ import annotations

import re
from collections import Counter

from Bio.Align import PairwiseAligner
from Bio.Seq import Seq
from Bio.SeqUtils import molecular_weight
from Bio.SeqUtils.ProtParam import ProteinAnalysis

DNA_ALPHABET = set("ACGT")
PROTEIN_ALPHABET = set("ACDEFGHIKLMNPQRSTVWY")


class SequenceError(ValueError):
    pass


def parse_fasta(text: str) -> list[tuple[str, str]]:
    """Return [(header, sequence)]. Plain sequences get the header 'sequence'."""
    text = (text or "").strip()
    if not text:
        raise SequenceError("No sequence provided.")
    if not text.startswith(">"):
        return [("sequence", re.sub(r"\s+", "", text).upper())]
    records, header, parts = [], None, []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith(">"):
            if header is not None:
                records.append((header, "".join(parts).upper()))
            header, parts = line[1:].strip() or "sequence", []
        else:
            parts.append(re.sub(r"\s+", "", line))
    if header is not None:
        records.append((header, "".join(parts).upper()))
    return [r for r in records if r[1]]


def clean_dna(seq: str) -> str:
    seq = re.sub(r"\s+", "", seq or "").upper().replace("U", "T")
    if not seq:
        raise SequenceError("Sequence is empty.")
    bad = sorted(set(seq) - DNA_ALPHABET)
    if bad:
        raise SequenceError(f"Invalid DNA characters: {', '.join(bad)}. Allowed: A, C, G, T (U is read as T).")
    return seq


def clean_protein(seq: str) -> str:
    seq = re.sub(r"\s+", "", seq or "").upper().rstrip("*")
    if not seq:
        raise SequenceError("Sequence is empty.")
    bad = sorted(set(seq) - PROTEIN_ALPHABET)
    if bad:
        raise SequenceError(f"Invalid amino-acid characters: {', '.join(bad)}. Allowed: the 20 standard amino acids.")
    return seq


def analyze_dna(raw: str) -> dict:
    seq = clean_dna(raw)
    n = len(seq)
    counts = Counter(seq)
    s = Seq(seq)
    gc = (counts["G"] + counts["C"]) / n * 100
    return {
        "length": n,
        "gc_content": round(gc, 2),
        "at_content": round(100 - gc, 2),
        "composition": {b: {"count": counts[b], "percent": round(counts[b] / n * 100, 2)} for b in "ACGT"},
        "complement": str(s.complement()),
        "reverse_complement": str(s.reverse_complement()),
        "transcription": str(s.transcribe()),
        "sequence": seq,
    }


def find_orfs(raw: str, min_length_aa: int = 30, start_codons: tuple[str, ...] = ("ATG",), table: int = 1) -> list[dict]:
    seq = clean_dna(raw)
    n = len(seq)
    stops = {"TAA", "TAG", "TGA"}
    starts = set(start_codons)
    orfs = []
    for strand, s in (("+", seq), ("-", str(Seq(seq).reverse_complement()))):
        for frame in range(3):
            i = frame
            while i + 3 <= n:
                if s[i:i + 3] in starts:
                    j = i
                    while j + 3 <= n and s[j:j + 3] not in stops:
                        j += 3
                    has_stop = j + 3 <= n
                    end = j + 3 if has_stop else j
                    nt = s[i:end]
                    coding = nt[:-3] if has_stop else nt
                    prot = str(Seq(coding[: len(coding) // 3 * 3]).translate(table=table))
                    aa_len = len(prot)
                    if aa_len >= min_length_aa:
                        if strand == "+":
                            start_pos, end_pos = i + 1, end
                        else:
                            start_pos, end_pos = n - end + 1, n - i
                        orfs.append({
                            "strand": strand,
                            "frame": frame + 1 if strand == "+" else -(frame + 1),
                            "start": start_pos,
                            "end": end_pos,
                            "length_nt": len(nt),
                            "length_aa": aa_len,
                            "start_codon": s[i:i + 3],
                            "stop_codon": s[j:j + 3] if has_stop else None,
                            "complete": has_stop,
                            "protein": prot,
                        })
                    i = end if has_stop else n  # continue after this ORF (longest-ORF per stop)
                else:
                    i += 3
    orfs.sort(key=lambda o: o["length_nt"], reverse=True)
    return orfs


def analyze_protein(raw: str) -> dict:
    seq = clean_protein(raw)
    pa = ProteinAnalysis(seq)
    counts = Counter(seq)
    return {
        "length": len(seq),
        "molecular_weight": round(molecular_weight(seq, seq_type="protein"), 2),
        "isoelectric_point": round(pa.isoelectric_point(), 2),
        "instability_index": round(pa.instability_index(), 2),
        "stable": pa.instability_index() < 40,
        "gravy": round(pa.gravy(), 3),
        "aromaticity": round(pa.aromaticity(), 3),
        "composition": {aa: {"count": counts[aa], "percent": round(counts[aa] / len(seq) * 100, 2)} for aa in sorted(counts)},
    }


def pairwise_align(a: str, b: str, mode: str = "global", match: float = 2, mismatch: float = -1,
                   gap_open: float = -2, gap_extend: float = -0.5, kind: str = "dna") -> dict:
    if mode not in ("global", "local"):
        raise SequenceError("mode must be 'global' or 'local'.")
    cleaner = clean_dna if kind == "dna" else clean_protein
    sa, sb = cleaner(a), cleaner(b)
    if len(sa) * len(sb) > 4_000_000:
        raise SequenceError("Sequences too long for interactive alignment (limit ~2000 x 2000).")
    al = PairwiseAligner()
    al.mode = mode
    if kind == "dna":
        al.match_score, al.mismatch_score = match, mismatch
    else:
        from Bio.Align import substitution_matrices
        al.substitution_matrix = substitution_matrices.load("BLOSUM62")
    al.open_gap_score, al.extend_gap_score = gap_open, gap_extend
    best = al.align(sa, sb)[0]
    score = float(best.score)
    # build gapped strings
    ga, gb = [], []
    pa = pb = 0
    for (a0, a1), (b0, b1) in zip(*best.aligned):
        while pa < a0 or pb < b0:
            if pa < a0 and pb < b0:
                ga.append(sa[pa]); gb.append(sb[pb]); pa += 1; pb += 1
            elif pa < a0:
                ga.append(sa[pa]); gb.append("-"); pa += 1
            else:
                ga.append("-"); gb.append(sb[pb]); pb += 1
        ga.append(sa[a0:a1]); gb.append(sb[b0:b1]); pa, pb = a1, b1
    if mode == "global":
        while pa < len(sa) or pb < len(sb):
            if pa < len(sa) and pb < len(sb):
                ga.append(sa[pa]); gb.append(sb[pb]); pa += 1; pb += 1
            elif pa < len(sa):
                ga.append(sa[pa]); gb.append("-"); pa += 1
            else:
                ga.append("-"); gb.append(sb[pb]); pb += 1
    A, B = "".join(ga), "".join(gb)
    mid = "".join("|" if x == y and x != "-" else (" " if "-" in (x, y) else ".") for x, y in zip(A, B))
    matches = mid.count("|")
    aln_len = len(A)
    return {
        "mode": mode, "score": score, "aligned_a": A, "aligned_b": B, "midline": mid,
        "length": aln_len, "matches": matches, "identity_percent": round(matches / aln_len * 100, 2) if aln_len else 0,
        "gaps": A.count("-") + B.count("-"),
        "start_a": int(best.aligned[0][0][0]) + 1 if mode == "local" and len(best.aligned[0]) else 1,
        "start_b": int(best.aligned[1][0][0]) + 1 if mode == "local" and len(best.aligned[1]) else 1,
    }
