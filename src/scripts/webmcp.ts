// WebMCP: one read-only tool an agent in the browser can call, where the browser offers the API. Chrome's docs name
// document.modelContext and an earlier explainer navigator.modelContext.
interface ModelContext {
  registerTool?: (tool: object) => unknown
}

const tool = {
  name: 'lietuva_registry',
  description:
    'List the Lithuanian registries and portals an AI can read through lietuva.dev, and how to install each.',
  inputSchema: { type: 'object', properties: {} },
  annotations: { readOnlyHint: true },
  execute: async () => (await fetch('/index.md')).text(),
}

const places = [document, navigator] as { modelContext?: ModelContext }[]
for (const context of new Set(places.map((p) => p.modelContext))) {
  // It may return a promise, and a refusal must not break the page.
  try {
    Promise.resolve(context?.registerTool?.(tool)).catch(() => {})
  } catch {}
}
