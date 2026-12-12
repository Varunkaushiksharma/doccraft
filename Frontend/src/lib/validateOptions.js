/** Returns an error message for the first invalid visible field, or "" if all is fine. */
export function validateOptions(fields = [], values) {
  for (const f of fields) {
    const isVisible = Object.entries(f.showIf ?? {}).every(([k, v]) => values[k] === v);
    if (!isVisible) continue;
    const value = String(values[f.name] ?? "").trim();
    if (f.required && !value) return `Enter a value for "${f.label}".`;
    if (f.minLength && value && value.length < f.minLength) return `"${f.label}" needs at least ${f.minLength} characters.`;
  }
  if (Number(values.startPage) > Number(values.endPage)) return "The first page must come before the last page.";
  return "";
}
