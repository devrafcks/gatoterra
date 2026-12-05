/**
 * CSV export: UTF-8 with BOM, quoted fields, and cells that a spreadsheet
 * could read as a formula (=, +, -, @, tab, CR) prefixed with an apostrophe.
 * Every file opens with a provenance block.
 */

function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = `'${s}`;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: Record<string, unknown>[], columns: string[], provenance: Record<string, string>) {
  const head = Object.entries(provenance).map(([k, v]) => `# ${k}: ${v.replace(/\n/g, " ")}`);
  const lines = [columns.map(cell).join(","), ...rows.map((r) => columns.map((c) => cell(r[c])).join(","))];
  return "﻿" + [...head, ...lines].join("\n") + "\n";
}

export function downloadText(filename: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
