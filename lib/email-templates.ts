import type { RowDataPacket } from "mysql2";

type TemplateFallback = {
  subject: string;
  html: string;
};

function escapeTemplateValue(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function applyTemplateVars(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_match, key: string) => escapeTemplateValue(vars[key] ?? "")
  );
}

function applySubjectVars(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_match, key: string) => vars[key] ?? ""
  );
}

export async function renderEmailTemplate(
  key: string,
  vars: Record<string, string>,
  fallback: TemplateFallback
): Promise<TemplateFallback> {
  try {
    const { getPool } = await import("@/lib/db");
    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT subject, body_html
       FROM email_templates
       WHERE template_key = :key
       LIMIT 1`,
      { key }
    );
    const template = rows[0] as
      | { subject: string; body_html: string }
      | undefined;

    if (template) {
      return {
        subject: applySubjectVars(template.subject, vars),
        html: applyTemplateVars(template.body_html, vars),
      };
    }
  } catch (error) {
    console.error(`email template "${key}" could not be loaded`, error);
  }

  return fallback;
}
