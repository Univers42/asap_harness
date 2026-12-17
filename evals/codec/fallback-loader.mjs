// A bare package the app's node_modules cannot give (MODE=host: the app's own node_modules is an
// empty docker mount point) is resolved from FALLBACK_NODE_MODULES instead. Chained after
// tests/canvas/ts-extension-loader.mjs, which owns every alias.
import { pathToFileURL } from "node:url";

const BASE = process.env.FALLBACK_NODE_MODULES;

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    const bare = !specifier.startsWith(".") && !specifier.startsWith("/") && !specifier.includes(":");
    if (!BASE || !bare || error?.code !== "ERR_MODULE_NOT_FOUND") throw error;
    return nextResolve(specifier, { ...context, parentURL: pathToFileURL(`${BASE}/zod/package.json`).href });
  }
}
