import type { Register } from 'claude-code'

const RULES = `# Token-cheap browsing
Screenshots are the costliest thing you send yourself. When using a browser or the desktop:
- Read pages with get_page_text, find or read_page (filter "interactive") before any screenshot.
- Take a screenshot only to see layout or find click coordinates. Always pass scale on every screenshot (0.5 normally; 1 only when small text must be read), or zoom on one region instead. Passing it yourself avoids a hook rewrite that auto mode makes you retry.
- Batch predictable steps (navigate, click, type, read) in one batch call, with at most one screenshot at its end.
- Do not screenshot to confirm a step whose tool result already says it worked.
- To only read a public page, use web-fetch, not a browser session.
- Prefer a dedicated connector (Gmail, Docs...) over driving a browser; computer-use is the last resort.
- Click by ref from find/read_page instead of screenshot coordinates when possible.`

const SCALE = 0.5
type Loose = Record<string, unknown>

// A screenshot with no scale given gets SCALE; zoom stays full size, it is for detail.
const shrink = (a: Loose): Loose =>
  a.action === 'screenshot' && a.scale === undefined ? { ...a, scale: SCALE } : a

const isBatchShot = (name: unknown) =>
  typeof name === 'string' && /(^|__)computer$/.test(name)

export const register: Register = on => {
  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    return { sections: [...r.sections, { id: 'lean-browse:rules', text: RULES, scope: 'session' }] }
  })

  // Single-action tools: built-in browser and Chrome take { action, scale }.
  for (const tool of ['mcp__Claude_Browser__computer', 'mcp__claude-in-chrome__computer'])
    on('tool.call', { tool }, ($, e, next) => next(shrink(e as unknown as Loose) as unknown as typeof e))

  // Desktop screenshot tool has no action: scale it whenever none is given.
  on('tool.call', { tool: 'mcp__computer-use__screenshot' }, ($, e, next) => {
    const a = e as unknown as Loose
    return next((a.scale === undefined ? { ...a, scale: SCALE } : a) as unknown as typeof e)
  })

  // Desktop batch: actions[] of { action, scale }.
  on('tool.call', { tool: 'mcp__computer-use__computer_batch' }, ($, e, next) => {
    const a = e as unknown as { actions?: Loose[] }
    return Array.isArray(a.actions)
      ? next({ ...a, actions: a.actions.map(shrink) } as unknown as typeof e)
      : next(e)
  })

  // Browser batches: actions[] of { name, input }; only `computer` items take screenshots.
  for (const tool of ['mcp__Claude_Browser__browser_batch', 'mcp__claude-in-chrome__browser_batch'])
    on('tool.call', { tool }, ($, e, next) => {
      const a = e as unknown as { actions?: { name?: unknown; input?: Loose }[] }
      return Array.isArray(a.actions)
        ? next({
            ...a,
            actions: a.actions.map(it =>
              isBatchShot(it?.name) && it.input ? { ...it, input: shrink(it.input) } : it),
          } as unknown as typeof e)
        : next(e)
    })
}
