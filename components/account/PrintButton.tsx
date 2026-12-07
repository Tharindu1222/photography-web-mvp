"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="mt-4 border border-black/20 px-4 py-2 text-xs uppercase tracking-[0.2em] print:hidden"
    >
      Print / Save PDF
    </button>
  );
}
