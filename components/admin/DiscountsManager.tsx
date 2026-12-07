"use client";

import { useCallback, useEffect, useState } from "react";

type PackageOption = { id: number; name: string };
type DiscountRow = {
  id: number;
  name: string;
  code: string | null;
  type: "percent" | "fixed";
  value: number;
  starts_at: string | null;
  ends_at: string | null;
  active: number;
  package_id: number | null;
  package_name?: string | null;
};

type FormState = {
  name: string;
  code: string;
  type: "percent" | "fixed";
  value: string;
  starts_at: string;
  ends_at: string;
  active: boolean;
  package_id: string;
};

const EMPTY: FormState = {
  name: "",
  code: "",
  type: "percent",
  value: "",
  starts_at: "",
  ends_at: "",
  active: true,
  package_id: "",
};

const fieldClass =
  "w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm outline-none focus:border-[#E5A93C]";

export default function DiscountsManager() {
  const [discounts, setDiscounts] = useState<DiscountRow[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      const [discountResponse, packageResponse] = await Promise.all([
        fetch("/api/admin/discounts"),
        fetch("/api/packages"),
      ]);
      const discountData = await discountResponse.json().catch(() => null);
      const packageData = await packageResponse.json().catch(() => null);
      if (!discountResponse.ok) {
        throw new Error(discountData?.error || "Could not load discounts");
      }
      if (!packageResponse.ok) {
        throw new Error(packageData?.error || "Could not load packages");
      }
      setDiscounts(Array.isArray(discountData) ? discountData : []);
      setPackages(Array.isArray(packageData) ? packageData : []);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not load discounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  function flash(message: string) {
    setStatus(message);
    setTimeout(() => setStatus(""), 3000);
  }

  function startAdd() {
    setEditingId(null);
    setForm(EMPTY);
    setShowForm(true);
  }

  function startEdit(discount: DiscountRow) {
    setEditingId(discount.id);
    setForm({
      name: discount.name,
      code: discount.code || "",
      type: discount.type,
      value: String(discount.value),
      starts_at: discount.starts_at || "",
      ends_at: discount.ends_at || "",
      active: !!discount.active,
      package_id: discount.package_id ? String(discount.package_id) : "",
    });
    setShowForm(true);
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch(
        editingId ? `/api/admin/discounts/${editingId}` : "/api/admin/discounts",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            code: form.code.trim() || null,
            type: form.type,
            value: Number(form.value),
            starts_at: form.starts_at || null,
            ends_at: form.ends_at || null,
            active: form.active,
            package_id: form.package_id ? Number(form.package_id) : null,
          }),
        }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Could not save discount");
      setShowForm(false);
      flash(editingId ? "Discount updated." : "Discount created.");
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save discount");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this discount? Existing bookings keep their snapshot.")) return;
    const response = await fetch(`/api/admin/discounts/${id}`, {
      method: "DELETE",
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      flash(data?.error || "Could not delete discount");
      return;
    }
    setDiscounts((current) => current.filter((discount) => discount.id !== id));
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
            Operations
          </p>
          <h1 className="mt-2 font-display text-3xl font-light">Discounts</h1>
          <p className="mt-2 text-sm text-[#8E8E93]">
            Manage automatic seasonal offers and optional customer codes.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {status && <p className="text-sm text-[#E5A93C]">{status}</p>}
          <button
            type="button"
            onClick={startAdd}
            className="border border-[#E5A93C]/60 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]"
          >
            + Add Discount
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mb-8 border border-white/10 bg-[#141414] p-6">
          <h2 className="mb-5 font-display text-xl">
            {editingId ? "Edit discount" : "New discount"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Name</span>
              <input className={fieldClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Code (blank = automatic)</span>
              <input className={fieldClass} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Type</span>
              <select className={fieldClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as FormState["type"] })}>
                <option value="percent">Percent</option>
                <option value="fixed">Fixed LKR</option>
              </select>
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Value</span>
              <input className={fieldClass} type="number" min="0.01" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Starts</span>
              <input className={fieldClass} type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Ends</span>
              <input className={fieldClass} type="date" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Package</span>
              <select className={fieldClass} value={form.package_id} onChange={(e) => setForm({ ...form, package_id: e.target.value })}>
                <option value="">All packages</option>
                {packages.map((pkg) => <option key={pkg.id} value={pkg.id}>{pkg.name}</option>)}
              </select>
            </label>
            <label className="flex items-end gap-3 pb-3">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-[#E5A93C]" />
              <span className="text-sm">Active</span>
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="border border-white/15 px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[#8E8E93]">Cancel</button>
            <button type="button" onClick={save} disabled={saving || !form.name.trim() || !(Number(form.value) > 0)} className="border border-[#E5A93C]/60 px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[#E5A93C] disabled:opacity-40">
              {saving ? "Saving…" : "Save discount"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#8E8E93]">Loading…</p>
      ) : discounts.length === 0 ? (
        <p className="text-sm text-[#8E8E93]">No discounts yet.</p>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-white/[0.04] text-[10px] uppercase tracking-[0.18em] text-[#8E8E93]">
              <tr><th className="p-3">Name / code</th><th className="p-3">Offer</th><th className="p-3">Dates</th><th className="p-3">Package</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {discounts.map((discount) => (
                <tr key={discount.id} className="border-t border-white/10">
                  <td className="p-3"><span className="text-white">{discount.name}</span><br /><span className="text-xs text-[#8E8E93]">{discount.code || "Automatic"}</span></td>
                  <td className="p-3">{discount.type === "percent" ? `${discount.value}%` : `Rs. ${discount.value.toLocaleString("en-LK")}`}</td>
                  <td className="p-3 text-[#8E8E93]">{discount.starts_at || "Any"} → {discount.ends_at || "Any"}</td>
                  <td className="p-3">{discount.package_name || "All packages"}</td>
                  <td className="p-3">{discount.active ? "Active" : "Inactive"}</td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => startEdit(discount)} className="mr-2 border border-[#E5A93C]/50 px-3 py-1.5 text-[10px] uppercase text-[#E5A93C]">Edit</button>
                    <button type="button" onClick={() => void remove(discount.id)} className="border border-white/15 px-3 py-1.5 text-[10px] uppercase text-[#8E8E93] hover:text-red-400">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
