import type { Topic } from "../data/content";
import { Icon } from "./icons";

export default function TopicGrid({ topics }: { topics: Topic[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {topics.map((t) => (
        <li key={t.title} className="card p-5">
          <Icon name={t.icon} size={22} className="text-accent" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold">{t.title}</h3>
          <p className="mt-1 text-sm text-mute">{t.summary}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </li>
      ))}
    </ul>
  );
}
