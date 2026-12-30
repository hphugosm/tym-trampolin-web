// Make spreadsheet text literal even for values beginning with operators.
// JSON remains the lossless format for data transfer.
export function csvCell(value: unknown): string {
  const text = String(value ?? "");
  const prefix = typeof value === "string" && (/^[\t\r\n]/.test(text) ||
    /^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(text)) ? "'" : "";
  return '"' + prefix + text.replaceAll('"', '""') + '"';
}
