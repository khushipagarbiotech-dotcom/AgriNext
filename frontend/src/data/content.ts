export type Topic = { title: string; icon: string; summary: string; points: string[] };

export const biotechTopics: Topic[] = [
  { title: "Molecular biology", icon: "Dna", summary: "How DNA, RNA and proteins store, copy and express biological information.", points: ["DNA replication, transcription and translation", "PCR, cloning and restriction digestion", "Gene regulation and epigenetics"] },
  { title: "Genomics", icon: "Network", summary: "Study of complete genomes: structure, function, variation and evolution.", points: ["Genome assembly and annotation", "Comparative and functional genomics", "Variant calling and population genetics"] },
  { title: "Proteomics", icon: "Atom", summary: "Large-scale study of proteins, their structures, modifications and interactions.", points: ["Mass-spectrometry-based identification", "Protein structure and function", "Post-translational modification"] },
  { title: "Genetic engineering", icon: "Scissors", summary: "Deliberate modification of an organism's genetic material.", points: ["Recombinant DNA technology", "CRISPR-Cas genome editing", "Transgenic organisms"] },
  { title: "Plant biotechnology", icon: "Sprout", summary: "Using tissue culture and molecular tools to improve plants.", points: ["Micropropagation and tissue culture", "Agrobacterium-mediated transformation", "Marker-assisted selection"] },
  { title: "Agricultural biotechnology", icon: "Wheat", summary: "Biological tools for crops, livestock and soils.", points: ["Stress-tolerant and pest-resistant crops", "Biofertilizers and biopesticides", "Molecular diagnostics for pathogens"] },
  { title: "Microbiology", icon: "Bug", summary: "Bacteria, fungi, archaea and viruses, and their roles in health and farming.", points: ["Culture, identification and 16S profiling", "Plant-microbe interactions", "Antimicrobial resistance"] },
  { title: "Computational biology", icon: "Cpu", summary: "Mathematical and computational models of biological systems.", points: ["Systems biology and network models", "Structure prediction", "Machine learning on omics data"] },
  { title: "Next-generation sequencing", icon: "ScanLine", summary: "Massively parallel sequencing of DNA and RNA.", points: ["Short-read and long-read platforms", "RNA-seq, ChIP-seq and metagenomics", "Quality control, alignment and variant calling"] },
  { title: "AI in agriculture", icon: "Brain", summary: "Machine learning for phenotyping, disease detection and yield forecasting.", points: ["Image-based plant disease recognition", "Genomic selection models", "Precision-agriculture decision support"] },
];

export const bioinfoTopics: Topic[] = [
  { title: "Sequence analysis", icon: "Binary", summary: "Composition, motifs, ORFs and translation of nucleotide and protein sequences.", points: ["GC content and composition", "Open reading frames", "Protein physicochemical properties"] },
  { title: "Alignment and homology", icon: "AlignLeft", summary: "Comparing sequences to infer function and evolutionary relationships.", points: ["Pairwise: Needleman–Wunsch, Smith–Waterman", "Multiple alignment", "BLAST database searches"] },
  { title: "Read processing", icon: "Layers", summary: "From raw sequencing reads to biological results.", points: ["Quality control and trimming", "Mapping to reference genomes", "Quantification and differential expression"] },
  { title: "Databases and annotation", icon: "Database", summary: "Public repositories that make sequences, structures and literature reusable.", points: ["INSDC: GenBank, ENA, DDBJ", "UniProt and PDB", "Pathway and ontology resources"] },
];

export const agriTopics: Topic[] = [
  { title: "Plant biotechnology", icon: "Sprout", summary: "Tissue culture, transformation and genome editing to build better crops.", points: ["Somatic embryogenesis", "Transgenic and edited plants", "Biosafety and regulation"] },
  { title: "Crop science", icon: "Wheat", summary: "Agronomy, physiology and management of field and horticultural crops.", points: ["Crop physiology and yield components", "Nutrient and water management", "Post-harvest science"] },
  { title: "Plant genomics", icon: "Dna", summary: "Reference genomes and pan-genomes of crop species.", points: ["Gene discovery and QTL mapping", "GWAS in crops", "Comparative plant genomics"] },
  { title: "Plant pathology", icon: "Microscope", summary: "Diseases caused by fungi, bacteria, viruses and nematodes.", points: ["Disease cycle and epidemiology", "Resistance genes and breeding", "Molecular diagnostics"] },
  { title: "Agricultural microbiology", icon: "Bug", summary: "Microbes that fix nitrogen, solubilize nutrients and suppress disease.", points: ["Rhizobia and mycorrhizae", "Plant growth-promoting rhizobacteria", "Microbial biocontrol"] },
  { title: "Soil biotechnology", icon: "Mountain", summary: "Using soil microbes and biochemistry to restore soil health.", points: ["Soil microbiome profiling", "Bioremediation", "Organic matter and carbon cycling"] },
  { title: "Sustainable agriculture", icon: "Recycle", summary: "Producing food while protecting resources.", points: ["Integrated pest management", "Conservation tillage and crop rotation", "Reducing fertilizer and water inputs"] },
  { title: "Crop improvement", icon: "TrendingUp", summary: "Conventional and molecular breeding for yield, quality and resilience.", points: ["Marker-assisted and genomic selection", "Mutation breeding", "Climate-resilient varieties"] },
  { title: "Plant disease research", icon: "ShieldAlert", summary: "Understanding host–pathogen interactions to protect yield.", points: ["Effector biology", "Plant immunity", "Resistance durability"] },
  { title: "Agricultural bioinformatics", icon: "Binary", summary: "Computational tools for crop genomes, transcriptomes and phenotypes.", points: ["Plant genome databases", "Transcriptome analysis", "Phenomics data pipelines"] },
  { title: "AI in agriculture", icon: "Brain", summary: "Machine learning for monitoring and decision support.", points: ["Image-based disease scanning", "Remote sensing and yield prediction", "Robotics and automation"] },
];

// PubMed queries used for live "latest research" and library categories (real searches, no stored papers).
export const libraryCategories: { name: string; query: string }[] = [
  { name: "Plant genomics", query: "plant genomics[Title/Abstract]" },
  { name: "Plant pathology", query: "plant pathology[Title/Abstract] OR plant disease[Title/Abstract]" },
  { name: "Crop improvement", query: "crop improvement[Title/Abstract] OR plant breeding[Title/Abstract]" },
  { name: "CRISPR in plants", query: "CRISPR[Title/Abstract] AND plants[Title/Abstract]" },
  { name: "Soil microbiome", query: "soil microbiome[Title/Abstract]" },
  { name: "Bioinformatics", query: "bioinformatics[Title/Abstract] AND plant[Title/Abstract]" },
  { name: "AI in agriculture", query: "(deep learning OR machine learning)[Title/Abstract] AND (crop OR plant disease)[Title/Abstract]" },
  { name: "Agricultural microbiology", query: "agricultural microbiology[Title/Abstract] OR rhizosphere[Title/Abstract]" },
];
