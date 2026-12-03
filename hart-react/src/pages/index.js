import { MODELS, faithful } from "./models";

export const CUSTOM_KEYS = Object.keys(MODELS);

// The custom layout model for a page, or null when the page uses the generic
// template (not one of the eight, or its content no longer matches; D-046).
export function customModelFor(key, nodes) {
  const model = MODELS[key];
  if (!model) return null;
  try {
    const result = model(nodes);
    // Any content the layout would drop or reorder sends the page to the
    // generic template instead (PG-AP01).
    return faithful(result, nodes) ? result : null;
  } catch {
    return null;
  }
}
