/**
 * Argument for SQL `col = COALESCE($n, col)` updates.
 *
 * - `undefined` → `null` → COALESCE keeps the existing column (field omitted
 *   from a partial payload).
 * - `''` / `0` / `false` → kept as-is → COALESCE writes the new value, so the
 *   admin can clear a text field or set a falsy number/flag.
 * - `null` → `null` → also "leave unchanged" under COALESCE. Callers that need
 *   a SQL NULL must assign the column directly, without COALESCE.
 *
 * Never use `value || null`: empty strings become null and can never clear a
 * column (QIR-314).
 */
export const toCoalesceArg = (value) => (value === undefined ? null : value);

/**
 * JSON/array column variant for COALESCE updates.
 * - `undefined` / `null` → leave unchanged (Postgres JSON null from a GET must
 *   not wipe the gallery on the next save).
 * - `[]` → write `[]` (admin cleared every slot).
 * - non-empty array → write the stringified value.
 */
export const toCoalesceJsonArg = (value) =>
  value === undefined || value === null ? null : JSON.stringify(value);