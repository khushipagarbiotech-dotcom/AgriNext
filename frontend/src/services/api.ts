import type { Paper } from "../utils/bio";

export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError(`Cannot reach the OmicsDB API at ${API_URL}. Start the backend (see QUICKSTART.md) or check VITE_API_URL.`, 0);
  }
  if (!res.ok) {
    let detail = `Request failed (HTTP ${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
      else if (Array.isArray(body.detail)) detail = body.detail.map((d: { loc?: string[]; msg: string }) => `${(d.loc ?? []).slice(1).join(".")}: ${d.msg}`).join("; ");
    } catch { /* ignore */ }
    throw new ApiError(detail, res.status);
  }
  return res.json() as Promise<T>;
}

const json = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export type Status = { plant_id: boolean; ncbi_api_key: boolean; ncbi_email: boolean; ebi_email: boolean; blast: boolean; pubmed: boolean; clustalo: boolean };
export type DnaResult = { header: string; length: number; gc_content: number; at_content: number; composition: Record<string, { count: number; percent: number }>; complement: string; reverse_complement: string; transcription: string; sequence: string };
export type Orf = { strand: "+" | "-"; frame: number; start: number; end: number; length_nt: number; length_aa: number; start_codon: string; stop_codon: string | null; complete: boolean; protein: string };
export type ProteinResult = { header: string; length: number; molecular_weight: number; isoelectric_point: number; instability_index: number; stable: boolean; gravy: number; aromaticity: number; composition: Record<string, { count: number; percent: number }> };
export type AlignResult = { mode: string; score: number; aligned_a: string; aligned_b: string; midline: string; length: number; matches: number; identity_percent: number; gaps: number };
export type Hsp = { bit_score: number; evalue: number; identity: number; align_len: number; identity_percent: number; gaps: number; query: string; midline: string; subject: string; query_from: number; query_to: number; hit_from: number; hit_to: number };
export type BlastHit = { id: string; accession: string; description: string; length: number; url: string | null; hsps: Hsp[] };
export type BlastResults = { program: string; database: string; query_length: number; hit_count: number; hits: BlastHit[] };
export type PhenotypeResult = {
  plant_part: "leaf" | "stem" | "flower" | "fruit" | "root";
  analysis_type: string;
  traits: {
    image_width_px: number;
    image_height_px: number;
    estimated_object_bbox_px: { width: number; height: number };
    estimated_object_area_px: number;
    estimated_object_area_percent: number;
    object_aspect_ratio_width_height: number;
    dominant_colour: string;
    mean_rgb: { red: number; green: number; blue: number };
    mean_saturation_0_255: number;
    mean_brightness_0_255: number;
    colour_distribution_percent: { green_percent: number; red_pink_percent: number; yellow_orange_percent: number; blue_purple_percent: number; other_percent: number };
    green_pixel_percent: number;
    texture_intensity_std_0_255: number;
    shape_extent_0_to_1: number;
    shape_compactness_estimate: number;
    estimated_boundary_pixels: number;
  };
  interpretation: string;
  limitations: string[];
  image_quality: { width_px: number; height_px: number; foreground_mask_percent: number };
};

export type PlantResult = {
  is_plant: number | null;
  plants: { name: string; probability: number; common_names?: string[] | null; description?: string | null; url?: string | null }[];
  is_healthy: number | null;
  diseases: { name: string; probability: number; common_names?: string[] | null; description?: string | null; cause?: string | null; url?: string | null; treatment?: { biological?: string[]; chemical?: string[]; prevention?: string[] } | null }[];
};

export const api = {
  status: () => request<Status>("/api/status"),
  dna: (sequence: string) => request<DnaResult>("/api/dna/analyze", json({ sequence })),
  orf: (sequence: string, min_length_aa: number, alternative_starts: boolean, table: number) =>
    request<{ sequence_length: number; count: number; orfs: Orf[] }>("/api/orf/find", json({ sequence, min_length_aa, alternative_starts, table })),
  protein: (sequence: string) => request<ProteinResult>("/api/protein/analyze", json({ sequence })),
  align: (body: Record<string, unknown>) => request<AlignResult>("/api/align/pairwise", json(body)),
  blastOptions: () => request<Record<string, string[]>>("/api/blast/options"),
  blastSubmit: (body: Record<string, unknown>) => request<{ rid: string; estimated_seconds: number | null }>("/api/blast/submit", json(body)),
  blastStatus: (rid: string) => request<{ status: string }>(`/api/blast/${rid}/status`),
  blastResults: (rid: string) => request<BlastResults>(`/api/blast/${rid}/results`),
  clustalSubmit: (fasta: string, seq_type: string) => request<{ job_id: string }>("/api/clustalo/submit", json({ fasta, seq_type })),
  clustalStatus: (id: string) => request<{ status: string }>(`/api/clustalo/${id}/status`),
  clustalResult: (id: string) => request<{ alignment: string }>(`/api/clustalo/${id}/result`),
  pubmed: (p: { q: string; author: string; year_from?: string; year_to?: string; page: number; page_size?: number }) => {
    const qs = new URLSearchParams({ q: p.q, author: p.author, page: String(p.page), page_size: String(p.page_size ?? 10) });
    if (p.year_from) qs.set("year_from", p.year_from);
    if (p.year_to) qs.set("year_to", p.year_to);
    return request<{ total: number; page: number; page_size: number; articles: Paper[] }>(`/api/pubmed/search?${qs}`);
  },
  plant: (file: File) => { const f = new FormData(); f.append("image", file); return request<PlantResult>("/api/plant/scan", { method: "POST", body: f }); },
  phenotype: (file: File, plantPart: string) => {
    const f = new FormData(); f.append("image", file);
    return request<PhenotypeResult>(`/api/plant/phenotype?plant_part=${encodeURIComponent(plantPart)}`, { method: "POST", body: f });
  },
  contact: (body: Record<string, string>) => request<{ ok: boolean; message: string }>("/api/contact", json(body)),
};
export type AuthUser = {
  id: number;
  name: string;
  email: string;
  institution: string;
  research_field: string;
  is_verified: number;
  role: string;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
};

export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    institution: string;
    research_field: string;
  }) => request<{
    message: string;
    user_id: number;
    email_verification_required: boolean;
  }>("/api/auth/register", json(body)),

  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", json({ email, password })),

  me: (token: string) =>
    request<AuthUser>("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
