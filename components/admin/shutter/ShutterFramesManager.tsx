"use client";

import { useCallback, useEffect, useState } from "react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import type { ShutterCategory, ShutterFrame } from "@/lib/db";
import {
  apiJson,
  ghostBtn,
  inputClass,
  jsonInit,
  labelClass,
  LoadError,
  primaryBtn,
  FlashText,
  useFlash,
} from "@/components/admin/shutter/shared";

const CATEGORIES: ShutterCategory[] = ["Portraits", "Events", "Brand"];

type FormState = { title: string; category: ShutterCategory; image: string; featured: boolean };
const EMPTY: FormState = { title: "", category: "Portraits", image: "", featured: false };

export default function ShutterFramesManager() {
  const [frames, setFrames] = useState<ShutterFrame[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const { message, flash } = useFlash();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiJson<ShutterFrame[]>(
        "/api/shutter/frames",
        undefined,
        "Could not load frames"
      );
      // Static fallback rows (negative ids) are not editable; show real rows only.
      setFrames(Array.isArray(data) ? data.filter((f) => f.id > 0) : []);
    } catch (err) {
      setFrames([]);
      setLoadError(err instanceof Error ? err.message : "Could not load frames.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startAdd() {
    setEditingId(null);
    setForm(EMPTY);
    setShowForm(true);
  }

  function startEdit(f: ShutterFrame) {
    setEditingId(f.id);
    setForm({ title: f.title, category: f.category, image: f.image, featured: !!f.featured });
    setShowForm(true);
  }

  async function save() {
    setSaving(true);
    try {
      const body = { ...form, title: form.title.trim() };
      await apiJson(
        editingId ? `/api/shutter/frames/${editingId}` : "/api/shutter/frames",
        jsonInit(editingId ? "PUT" : "POST", body),
        "Could not save frame"
      );
      flash(editingId ? "Saved." : "Added.");
      setShowForm(false);
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save frame.", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(f: ShutterFrame) {
    if (!confirm(`Delete frame “${f.title}”?`)) return;
    try {
      await apiJson(`/api/shutter/frames/${f.id}`, { method: "DELETE" }, "Could not delete frame");
      setFrames((prev) => prev.filter((x) => x.id !== f.id));
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not delete frame.", true);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-light">Portfolio frames</h2>
          <p className="mt-1 max-w-xl text-sm text-[#8E8E93]">
            All frames show on the portfolio page. The first 5 featured frames fill the home page “Selected frames” spread.
          </p>
        </div>
        <button type="button" onClick={startAdd} className={primaryBtn}>
          + Add frame
        </button>
      </div>
      <FlashText message={message} className="mb-4" />

      {showForm && (
        <div className="mb-8 border border-white/10 bg-[#141414] p-6">
          <h3 className="mb-5 font-display text-xl">{editingId ? "Edit frame" : "New frame"}</h3>
          <div className="grid gap-4">
            <label className="block">
              <span className={labelClass}>Title</span>
              <input
                value={form.title}
                maxLength={120}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as ShutterCategory }))
                }
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <ImageUploadField
              label="Image"
              value={form.image}
              onChange={(url) => setForm((f) => ({ ...f, image: url }))}
            />
            <label className="flex items-center gap-3 text-sm text-[#C7C7CC]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                className="h-4 w-4 accent-[#E5A93C]"
              />
              Featured on the home page spread
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className={ghostBtn}>
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || !form.title.trim() || !form.image}
              className={primaryBtn}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#8E8E93]">Loading…</p>
      ) : loadError ? (
        <LoadError message={loadError} onRetry={load} />
      ) : frames.length === 0 ? (
        <p className="text-sm text-[#8E8E93]">No frames yet. The list stays empty until a frame is added.</p>
      ) : (
        <div className="space-y-4">
          {frames.map((f) => (
            <div
              key={f.id}
              className="grid items-center gap-4 border border-white/10 bg-[#141414] p-4 sm:grid-cols-[120px_1fr_auto]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.image}
                alt={f.title}
                className="h-24 w-full rounded-sm object-cover sm:w-32"
              />
              <div>
                <h3 className="font-display text-lg text-white">{f.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] tracking-[0.2em] uppercase">
                  <span className="text-[#8E8E93]">{f.category}</span>
                  {!!f.featured && (
                    <span className="border border-[#E5A93C]/60 px-2 py-0.5 text-[#E5A93C]">
                      Featured
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => remove(f)}
                  className="border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase text-[#8E8E93] transition hover:border-red-400 hover:text-red-400"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(f)}
                  className="border border-[#E5A93C]/60 px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
