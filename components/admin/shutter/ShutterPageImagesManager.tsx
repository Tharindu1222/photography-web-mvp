"use client";

import { useCallback, useEffect, useState } from "react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import type { ShutterService, ShutterSettings } from "@/lib/db";
import {
  apiJson,
  inputClass,
  jsonInit,
  labelClass,
  LoadError,
  primaryBtn,
  FlashText,
  useFlash,
} from "@/components/admin/shutter/shared";

type ServiceDraft = Pick<ShutterService, "copy" | "image_1" | "image_2">;

export default function ShutterPageImagesManager() {
  const [services, setServices] = useState<ShutterService[]>([]);
  const [drafts, setDrafts] = useState<Record<number, ServiceDraft>>({});
  const [hero, setHero] = useState("");
  const [closing, setClosing] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const { message, flash } = useFlash();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [svc, settings] = await Promise.all([
        apiJson<ShutterService[]>("/api/shutter/services", undefined, "Could not load services"),
        apiJson<ShutterSettings>("/api/shutter/settings", undefined, "Could not load settings"),
      ]);
      const list = Array.isArray(svc) ? svc : [];
      setServices(list);
      setDrafts(
        Object.fromEntries(
          list.map((s) => [s.id, { copy: s.copy, image_1: s.image_1, image_2: s.image_2 }])
        )
      );
      setHero(settings.shutter_hero_image);
      setClosing(settings.shutter_closing_image);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load page images.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveSettings() {
    setBusy("settings");
    try {
      await apiJson(
        "/api/shutter/settings",
        jsonInit("PUT", { shutter_hero_image: hero, shutter_closing_image: closing }),
        "Could not save images"
      );
      flash("Saved.", false, "settings");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save images.", true, "settings");
    } finally {
      setBusy(null);
    }
  }

  async function saveService(s: ShutterService) {
    const d = drafts[s.id];
    if (!d) return;
    const key = "service-" + s.id;
    setBusy(key);
    try {
      await apiJson(
        `/api/shutter/services/${s.id}`,
        jsonInit("PUT", { copy: d.copy.trim(), image_1: d.image_1, image_2: d.image_2 }),
        "Could not save service"
      );
      flash("Saved.", false, key);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save service.", true, key);
    } finally {
      setBusy(null);
    }
  }

  function patch(id: number, p: Partial<ServiceDraft>) {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...p } }));
  }

  if (loading) return <p className="text-sm text-[#8E8E93]">Loading…</p>;
  if (loadError) return <LoadError message={loadError} onRetry={load} />;
  if (services.some((s) => s.id < 0)) {
    return (
      <div
        role="alert"
        className="border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-400"
      >
        The Shutter data is not in the database yet, so these images cannot be edited. Run{" "}
        <code>npm run db:setup</code> then <code>npm run db:seed</code>, then reload this page.
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className="font-display text-2xl font-light">Hero and closing band</h2>
        <p className="mt-1 mb-4 max-w-xl text-sm text-[#8E8E93]">
          The large photo at the top of the Shutter Vibes home page and the band at the bottom.
        </p>
        <div className="border border-white/10 bg-[#141414] p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <ImageUploadField label="Hero image" value={hero} onChange={setHero} />
            <ImageUploadField label="Closing band image" value={closing} onChange={setClosing} />
          </div>
          <div className="mt-6 flex items-center justify-end gap-4">
            <FlashText message={message?.key === "settings" ? message : null} />
            <button
              type="button"
              onClick={saveSettings}
              disabled={busy === "settings" || !hero || !closing}
              className={primaryBtn}
            >
              {busy === "settings" ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-light">Services</h2>
        <p className="mt-1 mb-4 max-w-xl text-sm text-[#8E8E93]">
          Text and two photos for each shoot type. The names are fixed because they are also portfolio categories.
        </p>
        <div className="space-y-6">
          {services.map((s) => {
            const d = drafts[s.id];
            if (!d) return null;
            const key = "service-" + s.id;
            return (
              <div key={s.id} className="border border-white/10 bg-[#141414] p-6">
                <p className={labelClass}>Name</p>
                <h3 className="mb-4 font-display text-xl text-white">{s.label}</h3>
                <label className="block">
                  <span className={labelClass}>Copy</span>
                  <textarea
                    value={d.copy}
                    rows={3}
                    maxLength={500}
                    onChange={(e) => patch(s.id, { copy: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <ImageUploadField
                    label="Image 1"
                    value={d.image_1}
                    onChange={(url) => patch(s.id, { image_1: url })}
                  />
                  <ImageUploadField
                    label="Image 2"
                    value={d.image_2}
                    onChange={(url) => patch(s.id, { image_2: url })}
                  />
                </div>
                <div className="mt-6 flex items-center justify-end gap-4">
                  <FlashText message={message?.key === key ? message : null} />
                  <button
                    type="button"
                    onClick={() => saveService(s)}
                    disabled={busy === key || !d.copy.trim() || !d.image_1 || !d.image_2}
                    className={primaryBtn}
                  >
                    {busy === key ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
