"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ImageUploadField from "@/components/admin/ImageUploadField";
import type { PageBlock, PageBlockGroup } from "@/lib/db";

type FormState = { eyebrow: string; title: string; body: string; image: string };
const EMPTY: FormState = { eyebrow: "", title: "", body: "", image: "" };

type Section = {
  group: PageBlockGroup;
  title: string;
  hint: string;
  list: boolean;
  showEyebrow: boolean;
  showTitle: boolean;
  showBody: boolean;
  titleLabel: string;
  bodyLabel: string;
};

const SECTIONS: Section[] = [
  {
    group: "category",
    title: "Category slides",
    hint: "Home page slides and the Contact “See our work” cards. Title, paragraph, and photo.",
    list: true,
    showEyebrow: false,
    showTitle: true,
    showBody: true,
    titleLabel: "Title",
    bodyLabel: "Paragraph",
  },
  {
    group: "testimonial",
    title: "Testimonials",
    hint: "Name, quote, and photo on the home page and the Reviews page.",
    list: true,
    showEyebrow: false,
    showTitle: true,
    showBody: true,
    titleLabel: "Name",
    bodyLabel: "Quote",
  },
  {
    group: "cta",
    title: "Home call to action",
    hint: "Heading, paragraph, and background photo at the bottom of the home and reviews pages.",
    list: false,
    showEyebrow: false,
    showTitle: true,
    showBody: true,
    titleLabel: "Heading",
    bodyLabel: "Paragraph",
  },
  {
    group: "contact_hero",
    title: "Contact hero",
    hint: "Eyebrow, title, paragraph, and photo at the top of the Contact page.",
    list: false,
    showEyebrow: true,
    showTitle: true,
    showBody: true,
    titleLabel: "Title",
    bodyLabel: "Paragraph",
  },
  {
    group: "menu",
    title: "Menu background",
    hint: "Photo behind the full-screen menu.",
    list: false,
    showEyebrow: false,
    showTitle: false,
    showBody: false,
    titleLabel: "Title",
    bodyLabel: "Paragraph",
  },
  {
    group: "login",
    title: "Sign in background",
    hint: "Full-page photo behind the Sign in form.",
    list: false,
    showEyebrow: false,
    showTitle: false,
    showBody: false,
    titleLabel: "Title",
    bodyLabel: "Paragraph",
  },
];

function formReady(section: Section, form: FormState) {
  if (!form.image) return false;
  if (section.showEyebrow && !form.eyebrow.trim()) return false;
  if (section.showTitle && !form.title.trim()) return false;
  if (section.showBody && !form.body.trim()) return false;
  return true;
}

export default function SiteImagesManager() {
  const [blocks, setBlocks] = useState<PageBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeGroup, setActiveGroup] = useState<PageBlockGroup | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  const load = useCallback(async (soft = false) => {
    if (!soft && blocksRef.current.length === 0) setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/page-blocks");
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load site images (" + res.status + ")."
        );
      }
      setBlocks(Array.isArray(data) ? data : []);
    } catch (err) {
      setBlocks([]);
      setLoadError(err instanceof Error ? err.message : "Could not load site images.");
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

  function startAdd(section: Section) {
    setActiveGroup(section.group);
    setEditingId(null);
    setForm(EMPTY);
    setShowForm(true);
  }

  function startEdit(section: Section, block: PageBlock) {
    setActiveGroup(section.group);
    setEditingId(block.id);
    setForm({
      eyebrow: block.eyebrow,
      title: block.title,
      body: block.body,
      image: block.image,
    });
    setShowForm(true);
  }

  async function save() {
    if (!activeGroup) return;
    setSaving(true);
    try {
      const payload = {
        group_key: activeGroup,
        eyebrow: form.eyebrow,
        title: form.title,
        body: form.body,
        image: form.image,
      };
      const res = await fetch(
        editingId ? `/api/page-blocks/${editingId}` : "/api/page-blocks",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editingId
              ? { eyebrow: form.eyebrow, title: form.title, body: form.body, image: form.image }
              : payload
          ),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) || "Save failed"
        );
      }
      flash(editingId ? "Saved." : "Added.");
      setShowForm(false);
      await load(true);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(`/api/page-blocks/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) || "Could not delete."
        );
      }
      setBlocks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  const activeSection = SECTIONS.find((s) => s.group === activeGroup) ?? null;

  return (
    <div>
      <div className="mb-10">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">Site</p>
        <h1 className="mt-2 font-display text-3xl font-light">Site Images</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#8E8E93]">
          Photos and the text beside them. Hero, About, What We Offer, and Spotlight stay on their own pages.
        </p>
        {status && <p className="mt-3 text-sm text-[#E5A93C]">{status}</p>}
      </div>

      <AnimatePresence>
        {showForm && activeSection && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-10 overflow-hidden border border-white/10 bg-[#141414]"
          >
            <div className="p-6">
              <h2 className="mb-5 font-display text-xl">
                {editingId ? `Edit ${activeSection.title}` : `New ${activeSection.title}`}
              </h2>
              <div className="grid gap-4">
                {activeSection.showEyebrow && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                      Eyebrow
                    </span>
                    <input
                      value={form.eyebrow}
                      onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))}
                      className="w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm outline-none focus:border-[#E5A93C]"
                    />
                  </label>
                )}
                {activeSection.showTitle && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                      {activeSection.titleLabel}
                    </span>
                    <input
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      className="w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm outline-none focus:border-[#E5A93C]"
                    />
                  </label>
                )}
                {activeSection.showBody && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                      {activeSection.bodyLabel}
                    </span>
                    <textarea
                      value={form.body}
                      onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                      rows={4}
                      className="w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm outline-none focus:border-[#E5A93C]"
                    />
                  </label>
                )}
                <ImageUploadField
                  label="Image"
                  value={form.image}
                  onChange={(url) => setForm((f) => ({ ...f, image: url }))}
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-white/15 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving || !formReady(activeSection, form)}
                  className="border border-[#E5A93C]/60 px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10 disabled:opacity-40"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <p className="text-sm text-[#8E8E93]">Loading…</p>
      ) : loadError ? (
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
      ) : (
        <div className="space-y-12">
          {SECTIONS.map((section) => {
            const rows = blocks.filter((b) => b.group_key === section.group);
            return (
              <section key={section.group}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-light">{section.title}</h2>
                    <p className="mt-1 max-w-xl text-sm text-[#8E8E93]">{section.hint}</p>
                  </div>
                  {(section.list || rows.length === 0) && (
                    <button
                      type="button"
                      onClick={() => startAdd(section)}
                      className="border border-[#E5A93C]/60 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10"
                    >
                      + Add
                    </button>
                  )}
                </div>
                {rows.length === 0 ? (
                  <p className="text-sm text-[#8E8E93]">Nothing saved yet. The site still shows the original copy.</p>
                ) : (
                  <div className="space-y-4">
                    {rows.map((block) => (
                      <div
                        key={block.id}
                        className="grid gap-4 border border-white/10 bg-[#141414] p-4 sm:grid-cols-[120px_1fr_auto]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={block.image}
                          alt={block.title || section.title}
                          className="h-24 w-full rounded-sm object-cover sm:w-32"
                        />
                        <div>
                          {block.eyebrow && (
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                              {block.eyebrow}
                            </p>
                          )}
                          {block.title && (
                            <h3 className="font-display text-lg text-white">{block.title}</h3>
                          )}
                          {block.body && (
                            <p className="mt-1 line-clamp-2 text-xs text-[#8E8E93]">{block.body}</p>
                          )}
                        </div>
                        <div className="flex items-start gap-2">
                          {section.list && (
                            <button
                              type="button"
                              onClick={() => remove(block.id)}
                              className="border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase text-[#8E8E93] transition hover:border-red-400 hover:text-red-400"
                            >
                              Delete
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => startEdit(section, block)}
                            className="border border-[#E5A93C]/60 px-3 py-1.5 text-[10px] tracking-[0.15em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
