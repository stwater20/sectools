import { createStep, findOperation, type RecipeStep } from "./recipe-utils.ts";

export const recipeStorageKey = "sectools.recipes.v1";
export type SavedRecipe = { id: string; name: string; steps: RecipeStep[]; updated: string };
export function validateSteps(value: unknown): RecipeStep[] {
  if (!Array.isArray(value) || value.length > 100) throw new Error("Expected a recipe with at most 100 steps.");
  return value.map((item) => {
    if (!item || typeof item !== "object" || typeof item.op !== "string" || !findOperation(item.op)) throw new Error(`Unsupported operation: ${String(item?.op ?? "unknown")}`);
    const step = createStep(item.op);
    if (!item.args || typeof item.args !== "object" || Array.isArray(item.args)) throw new Error("Operation arguments must be an object.");
    for (const key of Object.keys(item.args)) {
      if (!Object.hasOwn(step.args, key) || typeof item.args[key] !== "string" || item.args[key].length > 100_000) throw new Error(`Invalid argument: ${key}`);
      const arg = findOperation(item.op)!.args.find((field) => field.name === key)!;
      if (arg.options && !arg.options.some(([value]) => value === item.args[key])) throw new Error(`Invalid option: ${key}`);
      step.args[key] = item.args[key];
    }
    return { ...step, ...(item.disabled === true ? { disabled: true } : {}), ...(item.breakpoint === true ? { breakpoint: true } : {}) };
  });
}

// Only import mappings whose parameters can be preserved. Unknown operations are never skipped.
const chefMap: Record<string, string> = { "From Base64": "from-base64", "To Base64": "to-base64", "From Hex": "from-hex", "To Hex": "to-hex", "SHA1": "sha-1", "SHA2": "sha-256", "SHA256": "sha-256", "SHA384": "sha-384", "SHA512": "sha-512", "CRC-32": "crc32", "To Upper case": "upper", "To Lower case": "lower", "Trim": "trim", "Gunzip": "inflate", "Zlib Inflate": "inflate" };
function fromCyberChef(value: unknown[]): RecipeStep[] {
  return value.map((entry) => {
    if (!entry || typeof entry !== "object") throw new Error("Invalid CyberChef recipe.");
    const item = entry as { op: string; args?: unknown[]; disabled?: boolean; breakpoint?: boolean };
    const id = chefMap[item.op];
    if (!id) throw new Error(`Unsupported CyberChef operation: ${item.op}. Import stopped; no steps were skipped.`);
    const args = item.args ?? [];
    if (!Array.isArray(args)) throw new Error("Invalid CyberChef arguments.");
    const step = createStep(id);
    let supported = args.length === 0;
    if (item.op === "To Base64") supported = args.length === 0 || (args.length === 1 && args[0] === "A-Za-z0-9+/=");
    if (item.op === "From Base64") {
      supported = args.length === 0 || (args.length <= 3 && args[0] === "A-Za-z0-9+/=" && args.slice(1).every((v) => typeof v === "boolean") && args[2] !== true);
      step.args.removeInvalid = String(args[1] ?? true);
    }
    if (item.op === "From Hex") supported = args.length === 0 || (args.length === 1 && ["Auto", "Space", "None", "Colon"].includes(String(args[0])));
    if (item.op === "To Hex") { supported = args.length === 0 || (args.length === 1 && ["Space", "None", "Colon"].includes(String(args[0]))); step.args.separator = ({ Space: " ", None: "", Colon: ":" } as Record<string, string>)[String(args[0])] ?? " "; }
    if (item.op === "SHA2") { supported = args.length === 0 || (args.length === 1 && [256, 384, 512].includes(Number(args[0]))); step.op = `sha-${args[0] ?? 256}`; }
    if (!supported) throw new Error(`Unsupported arguments for ${item.op}. Import stopped; review this step in CyberChef.`);
    return { ...step, ...(item.disabled ? { disabled: true } : {}), ...(item.breakpoint ? { breakpoint: true } : {}) };
  });
}
export function importRecipeJson(raw: string): RecipeStep[] {
  if (raw.length > 1_000_000) throw new Error("Recipe JSON exceeds 1 MB.");
  const parsed: unknown = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    if (parsed.length > 100) throw new Error("Recipe exceeds 100 steps.");
    return parsed.some((step) => Array.isArray(step?.args)) ? validateSteps(fromCyberChef(parsed)) : validateSteps(parsed);
  }
  if (!parsed || typeof parsed !== "object" || !("version" in parsed) || parsed.version !== 1 || !("steps" in parsed)) throw new Error("Unsupported recipe document. Expected SecTools version 1 or a CyberChef recipe array.");
  return validateSteps(parsed.steps);
}
export function exportRecipeJson(name: string, steps: RecipeStep[]) { return JSON.stringify({ format: "sectools-recipe", version: 1, name: name.slice(0, 80), steps: validateSteps(steps) }, null, 2); }
export function readSavedRecipes(raw: string | null): SavedRecipe[] {
  if (!raw || raw.length > 5_000_000) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 50).flatMap((item) => {
      try { if (typeof item.id !== "string" || typeof item.name !== "string" || typeof item.updated !== "string") return []; return [{ id: item.id, name: item.name.slice(0, 80), updated: item.updated, steps: validateSteps(item.steps) }]; } catch { return []; }
    });
  } catch { return []; }
}
