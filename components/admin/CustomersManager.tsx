"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type CustomerListItem = {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  booking_count: number;
  active_bookings: number;
  latest_event_date: string | null;
};

type CustomerBooking = {
  id: number;
  status: string;
  event_date: string;
  package_name: string;
  total_amount: number;
  deposit_amount: number;
};

type CustomerDetail = {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  bookings: CustomerBooking[];
};

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

export default function CustomersManager() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = query ? `?q=${encodeURIComponent(query)}` : "";
      const res = await fetch(`/api/admin/customers${qs}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load customers"
        );
      }
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Load failed");
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const loadDetail = useCallback(async (id: number) => {
    setDetailLoading(true);
    setStatus("");
    try {
      const res = await fetch(`/api/admin/customers/${id}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load customer"
        );
      }
      setDetail(data as CustomerDetail);
      setName(data.name || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Load failed");
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId == null) {
      setDetail(null);
      return;
    }
    loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch(`/api/admin/customers/${selectedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Update failed"
        );
      }
      setStatus("Saved");
      await load();
      await loadDetail(selectedId);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!selectedId || !detail) return;
    if (
      !confirm(
        `Delete ${detail.name}? This also removes their bookings and payments.`
      )
    ) {
      return;
    }
    setDeleting(true);
    setStatus("");
    try {
      const res = await fetch(`/api/admin/customers/${selectedId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Delete failed"
        );
      }
      setSelectedId(null);
      setDetail(null);
      await load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const fieldClass =
    "w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]";

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(q.trim());
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, phone…"
          className="min-w-[16rem] flex-1 border border-white/15 bg-black px-4 py-2.5 text-sm outline-none focus:border-[#E5A93C]"
        />
        <button
          type="submit"
          className="border border-white/20 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase hover:border-[#E5A93C] hover:text-[#E5A93C]"
        >
          Search
        </button>
        {query && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setQuery("");
            }}
            className="px-3 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] hover:text-white"
          >
            Clear
          </button>
        )}
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-[#8E8E93]">Loading…</p>
          ) : customers.length === 0 ? (
            <p className="text-sm text-[#8E8E93]">No customers found.</p>
          ) : (
            customers.map((c) => {
              const active = selectedId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full border px-4 py-4 text-left transition ${
                    active
                      ? "border-[#E5A93C]/50 bg-[#E5A93C]/[0.06]"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-lg text-white">{c.name}</p>
                      <p className="mt-1 text-sm text-[#8E8E93]">{c.email}</p>
                      <p className="text-sm text-[#8E8E93]">{c.phone || "—"}</p>
                    </div>
                    <div className="text-right text-[10px] uppercase tracking-[0.16em] text-[#8E8E93]">
                      <p>{c.booking_count} bookings</p>
                      <p className="mt-1 text-[#E5A93C]">
                        {c.active_bookings} active
                      </p>
                      {c.latest_event_date && (
                        <p className="mt-1">Next/last {c.latest_event_date}</p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="border border-white/10 p-5">
          {!selectedId ? (
            <p className="text-sm text-[#8E8E93]">
              Select a customer to view and edit details.
            </p>
          ) : detailLoading ? (
            <p className="text-sm text-[#8E8E93]">Loading customer…</p>
          ) : !detail ? (
            <p className="text-sm text-red-400">Could not load customer.</p>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                  Customer #{detail.id}
                </p>
                <p className="mt-1 text-sm text-[#8E8E93]">
                  Joined {String(detail.created_at).slice(0, 10)}
                </p>
              </div>

              <form onSubmit={onSave} className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Name
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    className={fieldClass}
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={fieldClass}
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Phone
                  </span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    minLength={7}
                    className={fieldClass}
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#E5A93C] px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-black disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={onDelete}
                    className="border border-red-500/40 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-red-300 hover:border-red-400 disabled:opacity-60"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                </div>
                {status && (
                  <p
                    className={`text-sm ${
                      status === "Saved" ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {status}
                  </p>
                )}
              </form>

              <div>
                <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                  Recent bookings
                </h3>
                {detail.bookings.length === 0 ? (
                  <p className="mt-3 text-sm text-[#8E8E93]">No bookings yet.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {detail.bookings.map((b) => (
                      <li
                        key={b.id}
                        className="border border-white/10 px-3 py-3 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="text-white">
                              #{b.id} · {b.package_name}
                            </p>
                            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#8E8E93]">
                              {b.event_date} · {b.status.replaceAll("_", " ")}
                            </p>
                          </div>
                          <div className="text-right text-[#8E8E93]">
                            <p>{formatLKR(b.total_amount)}</p>
                            <p className="text-[#E5A93C]">
                              Adv {formatLKR(b.deposit_amount)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
