"use client";

import { useCallback, useEffect, useState } from "react";
import ImageUploadField from "@/components/admin/ImageUploadField";

const FIELDS: { key: string; label: string; hint: string }[] = [
  {
    key: "about_intro_image",
    label: "Story Photo",
    hint: "Photo shown beside the About story text. It stays in view while visitors scroll on desktop.",
  },
];

export default function AboutManager() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/about-settings");
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load about settings (" + res.status + ")."
        );
      }
      setSettings(data && typeof data === "object" ? data : {});
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Could not load about settings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function flash(msg: string) {
    setStatus(msg);
    setTimeout(() => setStatus(""), 2500);
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/about-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error();
      flash("About photo saved.");
    } catch {
      flash("Could not save photo.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#8E8E93]">Loading…</p>;
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-4 border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-400"
      >
        <span>{loadError}</span>
        <button
          type="button"
          onClick={() => load()}
          className="border border-red-400/40 px-3 py-1 text-[10px] tracking-[0.2em] uppercase transition hover:bg-red-400/10"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
            About Page
          </p>
          <h1 className="mt-2 font-display text-3xl font-light">About Photo</h1>
          <p className="mt-2 text-sm text-[#8E8E93]">
            Change the photo on the About page. Service photos are set under What We Offer.
          </p>
        </div>
        {status && (
          <p role="status" className="text-sm text-[#E5A93C]">
            {status}
          </p>
        )}
      </div>

      <div className="space-y-8">
        {FIELDS.map((field) => (
          <div key={field.key} className="border border-white/10 bg-[#141414] p-5">
            <p className="mb-1 text-sm text-white/85">{field.label}</p>
            <p className="mb-4 text-xs text-[#8E8E93]">{field.hint}</p>
            <ImageUploadField
              label="Image"
              value={settings[field.key] || ""}
              onChange={(url) => setSettings((prev) => ({ ...prev, [field.key]: url }))}
            />
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 z-10 mt-8 border-t border-white/10 bg-[#0A0A0A]/95 py-3 backdrop-blur">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="border border-[#E5A93C]/60 px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Photo"}
        </button>
      </div>
    </div>
  );
}
