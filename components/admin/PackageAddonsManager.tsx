"use client";

import { useCallback, useEffect, useState } from "react";
import type { PackageRow } from "@/lib/db";

type Addon = {
  id: number;
  package_id: number;
  name: string;
  price: number;
  is_active: number;
};

export default function PackageAddonsManager() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [packageId, setPackageId] = useState<number | "">("");
  const [addons, setAddons] = useState<Addon[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/packages")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setPackages(data);
      })
      .catch(() => setPackages([]));
  }, []);

  const loadAddons = useCallback(async (id: number) => {
    const res = await fetch(`/api/admin/package-addons?package_id=${id}`);
    const data = await res.json().catch(() => null);
    if (res.ok && Array.isArray(data)) setAddons(data);
    else setAddons([]);
  }, []);

  useEffect(() => {
    if (typeof packageId === "number") {
      loadAddons(packageId).catch(() => setAddons([]));
    } else {
      setAddons([]);
    }
  }, [packageId, loadAddons]);

  async function addAddon() {
    if (typeof packageId !== "number" || !name.trim()) return;
    setStatus("");
    const res = await fetch("/api/admin/package-addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: packageId,
        name: name.trim(),
        price: Number(price) || 0,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setStatus(
        (data && typeof data.error === "string" && data.error) || "Failed"
      );
      return;
    }
    setName("");
    setPrice("");
    setStatus("Add-on created");
    await loadAddons(packageId);
  }

  async function removeAddon(id: number) {
    if (typeof packageId !== "number") return;
    const res = await fetch(`/api/admin/package-addons/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setStatus(
        (data && typeof data.error === "string" && data.error) || "Delete failed"
      );
      return;
    }
    await loadAddons(packageId);
  }

  return (
    <div className="mt-12 space-y-4 border-t border-white/10 pt-10">
      <div>
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Add-ons
        </p>
        <h2 className="mt-2 font-display text-2xl font-light">
          Package add-ons
        </h2>
      </div>

      <select
        value={packageId === "" ? "" : String(packageId)}
        onChange={(e) =>
          setPackageId(e.target.value ? Number(e.target.value) : "")
        }
        className="w-full border border-white/15 bg-black px-3 py-2 text-sm outline-none focus:border-[#E5A93C]"
      >
        <option value="">Select package</option>
        {packages.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      {typeof packageId === "number" && (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Add-on name"
              className="border border-white/15 bg-black px-3 py-2 text-sm outline-none focus:border-[#E5A93C]"
            />
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price"
              type="number"
              min="0"
              className="border border-white/15 bg-black px-3 py-2 text-sm outline-none focus:border-[#E5A93C]"
            />
            <button
              type="button"
              onClick={addAddon}
              className="bg-[#E5A93C] px-4 py-2 text-[10px] tracking-[0.15em] uppercase text-black"
            >
              Add
            </button>
          </div>

          <ul className="space-y-2">
            {addons.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between border border-white/10 px-3 py-2 text-sm"
              >
                <span>
                  {a.name} · Rs. {Number(a.price).toLocaleString("en-LK")}
                  {!a.is_active ? " (inactive)" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => removeAddon(a.id)}
                  className="text-[10px] tracking-[0.15em] uppercase text-[#8E8E93] hover:text-red-300"
                >
                  Delete
                </button>
              </li>
            ))}
            {addons.length === 0 && (
              <li className="text-sm text-[#8E8E93]">No add-ons yet.</li>
            )}
          </ul>
        </>
      )}

      {status && <p className="text-sm text-[#8E8E93]">{status}</p>}
    </div>
  );
}
