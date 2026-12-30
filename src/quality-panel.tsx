import { useEffect, useState } from "react";
import { get, set } from "idb-keyval";
import { audit, fixFormatting, type Check } from "./quality";
import { templates, extractTemplate, type Template } from "./templates";
import { defaultLayout, type Layout } from "./layout";
export function QualityPanel({
  html,
  layout,
  onLayout,
  onHtml,
  preview,
}: {
  html: string;
  layout: Layout;
  onLayout: (l: Layout) => void;
  onHtml: (h: string) => void;
  preview: boolean;
}) {
  const [custom, C] = useState<Template[]>([]),
    [selected, S] = useState(templates[0]),
    [name, N] = useState(""),
    [message, M] = useState(""),
    [checks, Q] = useState<Check[]>([]);
  useEffect(() => {
    get<Template[]>("custom-templates")
      .then((v) => C(v || []))
      .catch(() => M("Template storage unavailable"));
  }, []);
  useEffect(() => {
    let active = true;
    const run = () => {
      if (active)
        Q(
          audit(
            html,
            layout,
            selected.layout,
            document.querySelector<HTMLElement>(preview?'.page-stack':'.paper .tiptap'),
          ),
        );
    };
    const t = setTimeout(run, 100);
    document.fonts?.ready.then(run);
    window.addEventListener("resize", run);
    return () => {
      active = false;
      clearTimeout(t);
      window.removeEventListener("resize", run);
    };
  }, [html, layout, selected, preview]);
  const score = checks.reduce((n, c) => n + (c.count === 0 ? c.weight : 0), 0);
  function apply(t: Template) {
    S(t);
    onLayout({ ...t.layout });
    onHtml(fixFormatting(html));
    M("Template applied; review headings and overflow.");
  }
  async function save() {
    if (!name.trim()) return;
    const t = {
      name: name.trim(),
      description: "Custom layout",
      layout: { ...layout },
    };
    const next = [...custom.filter((x) => x.name !== t.name), t];
    try {
      await set("custom-templates", next);
      C(next);
      S(t);
      M("Custom template saved");
    } catch {
      M("Could not save template");
    }
  }
  return (
    <section className="quality-panel">
      <h3>Smart quality checker</h3>
      <strong className="quality-score">
        {checks.length ? score : "—"}/100
      </strong>
      <progress max={100} value={score} />
      <p>Rule-based score; review content and pagination separately.</p>
      {checks.map((c) => (
        <p key={c.label}>
          {c.count ? "⚠" : "✓"} {c.label}: {c.count}
        </p>
      ))}
      <button
        onClick={() => {
          onHtml(fixFormatting(html));
          onLayout({ ...selected.layout });
          M(
            "Formatting corrected; oversized tables and ambiguous headings may need manual review.",
          );
        }}
      >
        Fix all formatting
      </button>
      <h3>Professional templates</h3>
      <select
        aria-label="Choose template"
        value={selected.name}
        onChange={(e) => {
          const t = [...templates, ...custom].find(
            (x) => x.name === e.target.value,
          );
          if (t) apply(t);
        }}
      >
        {[...templates, ...custom].map((t, i) => (
          <option key={i}>{t.name}</option>
        ))}
        {![...templates, ...custom].some((t) => t.name === selected.name) && (
          <option>{selected.name}</option>
        )}
      </select>
      <p>{selected.description}</p>
      <button onClick={() => apply(selected)}>Apply template</button>
      <button
        onClick={() => apply({ ...templates[0], layout: { ...defaultLayout } })}
      >
        Restore exact default
      </button>
      <label className="button sample-template">
        Extract sample DOCX
        <input
          hidden
          type="file"
          accept=".docx"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const r = await extractTemplate(f);
              apply(r.template);
              N(r.template.name);
              M(r.notes.join(" "));
            } catch (err) {
              M(String(err));
            }
          }}
        />
      </label>
      <input
        aria-label="Custom template name"
        placeholder="Template name"
        value={name}
        onChange={(e) => N(e.target.value)}
      />
      <button disabled={!name.trim()} onClick={() => void save()}>
        Save custom template
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
