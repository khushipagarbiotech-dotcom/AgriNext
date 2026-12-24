import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBox, Notice, PageHeader } from "../components/ui";
import { API_URL, api, type Status } from "../services/api";
import { useBookmarks, useTheme, type Theme } from "../utils/storage";

export function About() {
  return (
    <div className="page max-w-4xl">
      <PageHeader title="About OmicsDB" subtitle="A research portal that joins biotechnology, bioinformatics and agriculture." />
      <div className="space-y-8">
        <section><h2 className="text-xl font-bold">Mission</h2><p className="mt-2 text-mute">Make core bioinformatics analysis and trustworthy scientific resources easy to reach for students, researchers and agricultural scientists.</p></section>
        <section><h2 className="text-xl font-bold">Vision</h2><p className="mt-2 text-mute">A single place where a sequence, a paper and a field problem can be explored together.</p></section>
        <section><h2 className="text-xl font-bold">Scientific objectives</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-mute"><li>Provide transparent sequence analysis built on open-source Biopython.</li><li>Connect to official services (NCBI BLAST, PubMed, EBI Clustal Omega, Plant.id) rather than imitating them.</li><li>Curate links to authoritative databases, software and journals.</li><li>Support plant science with a disease scanner and an agriculture knowledge portal.</li></ul></section>
        <section><h2 className="text-xl font-bold">Applications</h2><p className="mt-2 text-mute">Teaching molecular biology, preparing sequences for cloning or primer design, first-pass homology searches, literature review, and quick crop-health checks.</p></section>
        <section><h2 className="text-xl font-bold">Honest limits</h2><p className="mt-2 text-mute">OmicsDB is a student-built project. Its tools are meant for exploration and learning; validate important findings with established pipelines.</p></section>
        <Link to="/tools" className="btn-primary inline-flex">Explore the tools</Link>
      </div>
    </div>
  );
}


export function Team() {
  return (
    <div className="page max-w-3xl">
      <PageHeader
        title="Our Team"
        subtitle="Meet the people behind OmicsDB."
      />

      <div className="space-y-5">
        <section className="card p-6">
          <h2 className="text-xl font-bold">Project Developers</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-4">
              <h3 className="text-lg font-semibold">Khushi Pagar</h3>
              <p className="mt-1 text-sm text-accent">Project Developer</p>
            </div>

            <div className="rounded-xl border border-line p-4">
              <h3 className="text-lg font-semibold">Nikhil Gosavi</h3>
              <p className="mt-1 text-sm text-accent">Project Developer</p>
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-xl font-bold">Project Guide</h2>
          <div className="mt-4 rounded-xl border border-line p-4">
            <h3 className="text-lg font-semibold">Dr. Varsha Rani</h3>
            <p className="mt-1 text-sm text-accent">Project Guide</p>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-lg font-bold">Get in Touch</h2>
          <p className="mt-2 text-sm text-mute">
            Questions, suggestions and research collaboration ideas are welcome.
          </p>
          <Link className="btn-primary mt-4 inline-flex" to="/contact">
            Contact OmicsDB Team
          </Link>
        </section>
      </div>
    </div>
  );
}


export function Contact() {
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null);
    const v: Record<string, string> = {};
    if (f.name.trim().length < 2) v.name = "Enter your name (2+ characters).";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = "Enter a valid email address.";
    if (f.subject.trim().length < 3) v.subject = "Enter a subject (3+ characters).";
    if (f.message.trim().length < 10) v.message = "Write at least 10 characters.";
    setErrs(v); if (Object.keys(v).length) return;
    setState("sending");
    try { await api.contact(f); setState("done"); setF({ name: "", email: "", subject: "", message: "" }); } catch (x) { setErr((x as Error).message); setState("idle"); }
  };
  const field = (k: keyof typeof f, label: string, area = false) => (
    <div><label className="label" htmlFor={k}>{label}</label>
      {area ? <textarea id={k} className="input h-36" value={f[k]} onChange={set(k)} aria-invalid={!!errs[k]} /> : <input id={k} className="input" value={f[k]} onChange={set(k)} type={k === "email" ? "email" : "text"} aria-invalid={!!errs[k]} />}
      {errs[k] && <p role="alert" className="mt-1 text-sm text-red-500">{errs[k]}</p>}</div>);
  return (
    <div className="page max-w-2xl">
      <PageHeader title="Contact" subtitle="Send a message to the OmicsDB Team." />
      {state === "done" && <Notice>Thanks — your message was saved. The team will read it.</Notice>}
      <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
        {field("name", "Name")}{field("email", "Email")}{field("subject", "Subject")}{field("message", "Message", true)}
        <button className="btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</button>
      </form>
      <ErrorBox message={err} />
    </div>
  );
}

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { items } = useBookmarks();
  const [s, setS] = useState<Status | null>(null), [down, setDown] = useState(false);
  useEffect(() => { api.status().then(setS).catch(() => setDown(true)); }, []);
  const row = (label: string, ok: boolean | undefined, need?: string) => <li className="flex justify-between gap-4 border-b border-line py-2 text-sm last:border-0"><span>{label}</span><span className={ok ? "text-accent" : "text-amber-600"}>{ok ? "Configured" : `Not configured${need ? ` (${need})` : ""}`}</span></li>;
  return (
    <div className="page max-w-3xl space-y-6">
      <PageHeader title="Settings" subtitle="Theme, saved data, service status and privacy." />
      <section className="card p-6"><h2 className="text-lg font-bold">Theme</h2>
        <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Theme">{(["light", "dark", "system"] as Theme[]).map((t) => <button key={t} role="radio" aria-checked={theme === t} className={theme === t ? "btn-primary capitalize" : "btn-ghost capitalize"} onClick={() => setTheme(t)}>{t}</button>)}</div></section>
      <section className="card p-6"><h2 className="text-lg font-bold">Saved data</h2>
        <p className="mt-2 text-sm text-mute">{items.length} saved paper(s) are stored only in this browser.</p>
        <button className="btn-ghost mt-3" disabled={!items.length} onClick={() => { if (confirm("Remove all saved papers from this browser?")) { localStorage.removeItem("agrinext-bookmarks"); window.dispatchEvent(new Event("agrinext-bookmarks")); } }}>Clear saved papers</button></section>
      <section className="card p-6"><h2 className="text-lg font-bold">API service status</h2>
        <p className="mt-1 text-xs text-mute">Backend: {API_URL}</p>
        {down ? <p className="mt-3 text-sm text-amber-600">The backend is not reachable. Start it (see QUICKSTART.md) or set VITE_API_URL.</p> : !s ? <p className="mt-3 text-sm text-mute">Checking…</p> : (
          <ul className="mt-3">{row("PubMed search", s.pubmed)}{row("NCBI BLAST", s.blast)}{row("NCBI API key (optional, faster limits)", s.ncbi_api_key)}{row("Clustal Omega (EBI)", s.ebi_email, "EBI_EMAIL")}{row("Plant.id", s.plant_id, "PLANT_ID_API_KEY")}</ul>)}</section>
      <section className="card p-6"><h2 className="text-lg font-bold">Privacy</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mute"><li>Theme and saved papers stay in your browser's local storage.</li><li>Sequences you analyze locally are processed by the OmicsDB backend and are not stored.</li><li>BLAST and Clustal Omega sequences are sent to NCBI and EMBL-EBI; plant photos are sent to Plant.id. Their privacy policies apply.</li><li>Contact messages (name, email, subject, message) are saved in the OmicsDB database.</li><li>API keys live only on the server and are never sent to the browser.</li></ul></section>
    </div>
  );
}

export function NotFound() {
  return <div className="page text-center"><h1 className="text-4xl font-extrabold">Page not found</h1><p className="mt-3 text-mute">That address doesn't exist on OmicsDB.</p><Link to="/" className="btn-primary mt-6 inline-flex">Back to Home</Link></div>;
}
