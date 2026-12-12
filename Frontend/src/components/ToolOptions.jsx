/**
 * Draws the extra inputs of a tool from its `options` list (see config/tools.js).
 * Supported field types: choice, text, password, number.
 */
export default function ToolOptions({ fields, values, onChange }) {
  const visible = fields.filter((f) =>
    // showIf: { mode: "range" } -> only show when values.mode === "range"
    Object.entries(f.showIf ?? {}).every(([key, expected]) => values[key] === expected)
  );

  return (
    <div className="mt-5 space-y-4">
      {visible.map((field) => (
        <div key={field.name}>
          {field.type === "choice" ? (
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">{field.label}</legend>
              <div className="flex flex-wrap gap-2">
                {field.choices.map((choice) => (
                  <label
                    key={choice.value}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand
                      ${values[field.name] === choice.value
                        ? "border-brand bg-brand-soft text-brand"
                        : "border-line bg-surface text-ink hover:bg-page"}`}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={choice.value}
                      checked={values[field.name] === choice.value}
                      onChange={() => onChange(field.name, choice.value)}
                      className="sr-only"
                    />
                    {choice.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">{field.label}</span>
              <input
                type={field.type}
                min={field.min}
                value={values[field.name]}
                placeholder={field.placeholder}
                onChange={(e) => onChange(field.name, e.target.value)}
                className="input"
              />
            </label>
          )}
          {field.hint && <p className="mt-1.5 text-sm text-muted">{field.hint}</p>}
        </div>
      ))}
    </div>
  );
}
