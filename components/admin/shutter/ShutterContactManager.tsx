"use client";

import { useCallback, useEffect, useState } from "react";
import type { ShutterSettings } from "@/lib/db";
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
import { brand } from "@/lib/content";

type Contact = { phone: string; email: string; address: string };

export default function ShutterContactManager() {
  const [form, setForm] = useState<Contact>({ phone: "", email: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const { message, flash } = useFlash();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const s = await apiJson<ShutterSettings>(
        "/api/shutter/settings",
        undefined,
        "Could not load contact details"
      );
      setForm({ phone: s.shutter_phone, email: s.shutter_email, address: s.shutter_address });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load contact details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    setSaving(true);
    // A value equal to the main brand default is stored as blank so it keeps following the brand.
    const stored = (value: string, brandDefault: string) =>
      value.trim() === brandDefault.trim() ? "" : value;
    try {
      await apiJson(
        "/api/shutter/settings",
        jsonInit("PUT", {
          shutter_phone: stored(form.phone, brand.phone),
          shutter_email: stored(form.email, brand.email),
          shutter_address: stored(form.address, brand.address),
        }),
        "Could not save contact details"
      );
      flash("Saved.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save contact details.", true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-[#8E8E93]">Loading…</p>;
  if (loadError) return <LoadError message={loadError} onRetry={load} />;

  const fields: { key: keyof Contact; label: string; type: string; max: number }[] = [
    { key: "phone", label: "Phone", type: "text", max: 64 },
    { key: "email", label: "Email", type: "text", max: 255 },
    { key: "address", label: "Address", type: "text", max: 255 },
  ];

  return (
    <div>
      <h2 className="font-display text-2xl font-light">Contact details</h2>
      <p className="mt-1 mb-4 max-w-xl text-sm text-[#8E8E93]">
        Shown on the Shutter Vibes contact page and footer. Leave a field blank to use the main brand details.
      </p>
      <div className="border border-white/10 bg-[#141414] p-6">
        <div className="grid gap-4">
          {fields.map((f) => (
            <label key={f.key} className="block">
              <span className={labelClass}>{f.label}</span>
              <input
                type={f.type}
                value={form[f.key]}
                maxLength={f.max}
                onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className={inputClass}
              />
            </label>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-end gap-4">
          <FlashText message={message} />
          <button type="button" onClick={save} disabled={saving} className={primaryBtn}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
