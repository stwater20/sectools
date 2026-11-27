import { runRecipe, type RecipeStep } from "./recipe-utils";

// A separate worker keeps regexes and large transformations cancellable without freezing the UI.
self.onmessage = async (event: MessageEvent<{ input: Uint8Array; steps: RecipeStep[] }>) => {
  try { self.postMessage({ results: await runRecipe(event.data.input, event.data.steps) }); }
  catch (error) { self.postMessage({ error: error instanceof Error ? error.message : "Recipe execution failed." }); }
};
