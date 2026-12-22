import pytest
from app import bio


def test_dna_analysis():
    r = bio.analyze_dna("ATGCGC")
    assert r["length"] == 6 and r["gc_content"] == 66.67 and r["at_content"] == 33.33
    assert r["complement"] == "TACGCG" and r["reverse_complement"] == "GCGCAT" and r["transcription"] == "AUGCGC"
    assert r["composition"]["G"]["count"] == 2


def test_dna_invalid():
    with pytest.raises(bio.SequenceError):
        bio.analyze_dna("ATGXZ")


def test_fasta_parse():
    assert bio.parse_fasta(">a\nAT\nGC\n>b\nTTT") == [("a", "ATGC"), ("b", "TTT")]


def test_orf_forward_and_reverse():
    s = "ATG" + "GCT" * 10 + "TAA"
    orfs = bio.find_orfs("CC" + s + "GG", min_length_aa=5)
    f = [o for o in orfs if o["strand"] == "+"][0]
    assert f["length_aa"] == 11 and f["complete"] and f["start"] == 3 and f["end"] == 2 + len(s) and f["frame"] == 3
    rc = bio.find_orfs(str(bio.Seq(s).reverse_complement()), min_length_aa=5)
    assert any(o["strand"] == "-" and o["length_aa"] == 11 for o in rc)


def test_protein():
    r = bio.analyze_protein("MKTAYIAKQRQISFVKSHFSRQ")
    assert r["length"] == 22 and 2400 < r["molecular_weight"] < 2700
    assert 5 < r["isoelectric_point"] < 12
    assert r["gravy"] == round(r["gravy"], 3)


def test_global_alignment():
    r = bio.pairwise_align("ACGT", "ACGT")
    assert r["score"] == 8 and r["identity_percent"] == 100
    r = bio.pairwise_align("ACGTT", "ACGT")
    assert len(r["aligned_a"]) == len(r["aligned_b"]) and r["gaps"] == 1


def test_local_alignment():
    r = bio.pairwise_align("TTTTACGTACGTTTTT", "GGACGTACGGG", mode="local")
    assert "ACGTACG" in r["aligned_a"].replace("-", "")
