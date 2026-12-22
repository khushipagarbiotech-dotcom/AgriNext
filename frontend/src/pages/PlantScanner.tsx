import { Upload, Leaf, Flower2, Sprout, Apple, ScanSearch, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorBox, Notice, PageHeader, Spinner } from "../components/ui";
import { api, type PhenotypeResult } from "../services/api";
import { useRun } from "../utils/useRun";

const PARTS = [
  { id: "leaf", label: "Leaf", detail: "Leaf colour and 2-D silhouette", Icon: Leaf },
  { id: "stem", label: "Stem", detail: "Stem colour and aspect ratio", Icon: Sprout },
  { id: "flower", label: "Flower", detail: "Flower colour and visible silhouette", Icon: Flower2 },
  { id: "fruit", label: "Fruit", detail: "Fruit colour and 2-D silhouette", Icon: Apple },
  { id: "root", label: "Root", detail: "Visible root colour and silhouette", Icon: ScanSearch },
] as const;

function Trait({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-xl border border-line bg-panel/50 p-3"><div className="text-xs text-mute">{label}</div><div className="mt-1 font-semibold">{value}</div></div>;
}

export default function PlantScanner() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [part, setPart] = useState<(typeof PARTS)[number]["id"]>("leaf");
  const [localErr, setLocalErr] = useState<string | null>(null);
  const { data, err, loading, run } = useRun<PhenotypeResult, [File, string]>(api.phenotype);

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f?: File) => {
    setLocalErr(null);
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setLocalErr("Choose a JPEG, PNG or WebP image.");
    if (f.size > 8 * 1024 * 1024) return setLocalErr("Image must be 8 MB or smaller.");
    setFile(f);
  };

  return (
    <div className="page">
      <PageHeader title="Plant Phenotype Scanner" subtitle="Upload a photo of a leaf, stem, flower, fruit or root to extract transparent image-based phenotype descriptors." official={{ label: "About Plant.id", url: "https://www.kindwise.com/plant-id" }} />
      <Notice>Phenotype screening works without an API key. Current measurements are approximate computer-vision descriptors from the image; species identification and AI disease assessment require a Plant.id API key and are not claimed by this offline analysis.</Notice>

      <div className="card p-5">
        <h2 className="text-lg font-bold">1. Select plant part</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map(({ id, label, detail, Icon }) => (
            <button key={id} type="button" onClick={() => setPart(id)} className={`rounded-xl border p-3 text-left transition ${part === id ? "border-accent bg-accent/10" : "border-line hover:border-accent/60"}`} aria-pressed={part === id}>
              <span className="flex items-center gap-2 font-semibold"><Icon size={18} />{label}</span>
              <span className="mt-1 block text-xs text-mute">{detail}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-6 text-lg font-bold">2. Upload a clear image</h2>
        <label className="mt-3 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line p-8 text-center hover:border-accent">
          <Upload aria-hidden="true" /><span className="font-semibold">Choose an image</span><span className="text-sm text-mute">JPEG, PNG or WebP, up to 8 MB. Use daylight, a plain background and keep the selected plant part in focus.</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
        {preview && <img src={preview} alt={`Selected ${part} image`} className="mx-auto mt-4 max-h-72 rounded-xl object-contain" />}
        <div className="mt-4 flex flex-wrap items-center gap-3"><button className="btn-primary" disabled={!file || loading} onClick={() => file && run(file, part)}>Analyze {part}</button>{file && <span className="text-sm text-mute">{file.name}</span>}</div>
      </div>

      <ErrorBox message={localErr ?? err} />
      {loading && <Spinner label={`Analyzing ${part} image…`} />}

      {data && (
        <div className="mt-6 space-y-5">
          <section className="card p-5">
            <div className="flex items-center gap-2"><ScanSearch size={20} className="text-accent"/><h2 className="text-lg font-bold">Phenotype results — {data.plant_part}</h2></div>
            <p className="mt-2 text-sm text-mute">{data.interpretation}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Trait label="Dominant colour" value={data.traits.dominant_colour} />
              <Trait label="Estimated object area" value={`${data.traits.estimated_object_area_percent}% of image`} />
              <Trait label="2-D aspect ratio (W/H)" value={data.traits.object_aspect_ratio_width_height} />
              <Trait label="Estimated bounding box" value={`${data.traits.estimated_object_bbox_px.width} × ${data.traits.estimated_object_bbox_px.height} px`} />
              <Trait label="Mean RGB" value={`${data.traits.mean_rgb.red}, ${data.traits.mean_rgb.green}, ${data.traits.mean_rgb.blue}`} />
              <Trait label="Mean brightness" value={`${data.traits.mean_brightness_0_255}/255`} />
              <Trait label="Mean saturation" value={`${data.traits.mean_saturation_0_255}/255`} />
              <Trait label="Image resolution" value={`${data.traits.image_width_px} × ${data.traits.image_height_px} px`} />
              <Trait label="Estimated foreground pixels" value={data.traits.estimated_object_area_px.toLocaleString()} />
              <Trait label="Green pixels" value={`${data.traits.green_pixel_percent}%`} />
              <Trait label="Texture variation (SD)" value={data.traits.texture_intensity_std_0_255} />
              <Trait label="Shape extent" value={data.traits.shape_extent_0_to_1} />
              <Trait label="Shape compactness estimate" value={data.traits.shape_compactness_estimate} />
              <Trait label="Estimated boundary pixels" value={data.traits.estimated_boundary_pixels.toLocaleString()} />
              <Trait label="Colour distribution" value={`Green ${data.traits.colour_distribution_percent.green_percent}% · Red/pink ${data.traits.colour_distribution_percent.red_pink_percent}% · Yellow/orange ${data.traits.colour_distribution_percent.yellow_orange_percent}% · Blue/purple ${data.traits.colour_distribution_percent.blue_purple_percent}%`} />
            </div>
          </section>
          <section className="card p-5">
            <h2 className="text-lg font-bold">Scientific interpretation and limitations</h2>
            <div className="mt-3 flex gap-2 rounded-lg bg-panel p-3 text-sm"><Info size={18} className="mt-0.5 shrink-0 text-accent"/><span>These values are computed from image pixels. They are not physical measurements and are not a validated machine-learning phenotype classification.</span></div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-mute">{data.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        </div>
      )}
    </div>
  );
}
