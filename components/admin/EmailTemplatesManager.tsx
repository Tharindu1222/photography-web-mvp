"use client";

import { useCallback, useEffect, useState } from "react";

type EmailTemplateRow = {
  id: number;
  template_key: string;
  subject: string;
  body_html: string;
  updated_at: string;
};

const VARIABLE_HINTS: Record<string, string[]> = {
  welcome: ["name", "accountUrl", "bookUrl"],
  booking_created_customer: [
    "name",
    "bookingId",
    "eventDate",
    "packageName",
    "depositAmount",
    "totalAmount",
    "payUrl",
  ],
  booking_created_admin: [
    "bookingId",
    "name",
    "email",
    "eventDate",
    "packageName",
    "totalAmount",
    "depositAmount",
    "adminUrl",
  ],
  deposit_received: [
    "name",
    "bookingId",
    "eventDate",
    "depositAmount",
    "totalAmount",
    "remainingAmount",
    "accountUrl",
  ],
  booking_confirmed: ["name", "bookingId", "eventDate", "status", "accountUrl"],
  booking_declined: ["name", "bookingId", "eventDate", "status", "accountUrl"],
  balance_paid: ["name", "bookingId", "eventDate", "totalAmount", "accountUrl"],
  shoot_completed: [
    "name",
    "bookingId",
    "eventDate",
    "packageName",
    "remainingAmount",
    "paymentNote",
    "accountUrl",
  ],
};

const fieldClass =
  "w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]";

export default function EmailTemplatesManager() {
  const [templates, setTemplates] = useState<EmailTemplateRow[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const selectTemplate = useCallback((template: EmailTemplateRow) => {
    setSelectedKey(template.template_key);
    setSubject(template.subject);
    setBodyHtml(template.body_html);
  }, []);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/email-templates");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Could not load email templates");
      }
      const rows = Array.isArray(data) ? (data as EmailTemplateRow[]) : [];
      setTemplates(rows);
      if (rows.length) selectTemplate(rows[0]);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not load email templates"
      );
    } finally {
      setLoading(false);
    }
  }, [selectTemplate]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function save() {
    if (!selectedKey) return;
    setSaving(true);
    setStatus("");
    try {
      const response = await fetch(
        `/api/admin/email-templates/${encodeURIComponent(selectedKey)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, body_html: bodyHtml }),
        }
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Could not save email template");
      }
      setTemplates((current) =>
        current.map((template) =>
          template.template_key === selectedKey
            ? { ...template, subject, body_html: bodyHtml }
            : template
        )
      );
      setStatus("Template saved.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not save email template"
      );
    } finally {
      setSaving(false);
    }
  }

  const hints = VARIABLE_HINTS[selectedKey] ?? [];

  return (
    <div>
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Communications
        </p>
        <h1 className="mt-2 font-display text-3xl font-light">
          Email Templates
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#8E8E93]">
          Edit subjects and inner HTML. Velvet Keepsake branding is wrapped
          around the body automatically when an email is sent.
        </p>
      </div>

      {status && (
        <p role="status" className="mb-5 text-sm text-[#E5A93C]">
          {status}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#8E8E93]">Loading…</p>
      ) : templates.length === 0 ? (
        <p className="text-sm text-[#8E8E93]">No email templates found.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="border border-white/10 bg-[#101010] p-2">
            {templates.map((template) => {
              const active = template.template_key === selectedKey;
              return (
                <button
                  key={template.template_key}
                  type="button"
                  onClick={() => selectTemplate(template)}
                  className={`block w-full border-l-2 px-4 py-3 text-left transition ${
                    active
                      ? "border-[#E5A93C] bg-white/[0.04] text-white"
                      : "border-transparent text-[#8E8E93] hover:text-white"
                  }`}
                >
                  <span className="block text-xs tracking-wide">
                    {template.template_key.replaceAll("_", " ")}
                  </span>
                  <span className="mt-1 block truncate text-[11px] opacity-70">
                    {template.subject}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border border-white/10 bg-[#141414] p-5 sm:p-6">
            <p className="mb-5 font-mono text-xs text-[#8E8E93]">
              {selectedKey}
            </p>
            <label className="block">
              <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                Subject
              </span>
              <input
                className={fieldClass}
                value={subject}
                maxLength={255}
                onChange={(event) => setSubject(event.target.value)}
              />
            </label>

            <label className="mt-5 block">
              <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                Body HTML
              </span>
              <textarea
                className={`${fieldClass} min-h-72 resize-y font-mono leading-6`}
                value={bodyHtml}
                onChange={(event) => setBodyHtml(event.target.value)}
              />
            </label>

            <div className="mt-4">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                Available variables
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {hints.map((hint) => (
                  <code
                    key={hint}
                    className="border border-white/10 bg-black/20 px-2 py-1 text-xs text-[#E5A93C]"
                  >
                    {`{{${hint}}}`}
                  </code>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#8E8E93]">
                Variable values are HTML-escaped. Unknown variables render as
                blank text.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving || !subject.trim() || !bodyHtml.trim()}
                className="border border-[#E5A93C]/60 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C] disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save template"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
