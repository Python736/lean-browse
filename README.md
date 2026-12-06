# lean-browse

A Claude Code mod that cuts the token cost of browser and desktop work without changing what Claude can do.

## What it does

- **Half-size screenshots by default.** Any screenshot taken with no `scale` gets `scale: 0.5`. That covers the built-in browser, Claude in Chrome, computer-use, and their batch tools. Click coordinates stay in the full-size frame. `zoom` is left at full size, and Claude can still pass `scale: 1` when small text must be read.
- **Text-first browsing rules** added to the system prompt. Claude reads pages with `get_page_text` / `find` / `read_page` before screenshotting. It batches predictable steps, skips confirmation screenshots, uses web-fetch for read-only pages, and prefers connectors over driving a browser.

## Measured

Built-in browser, `example.com`, 800x600 viewport:

| Screenshot | Size | Image tokens (w*h/750) |
| --- | --- | --- |
| scale 1 (default without this mod) | 800x600 | ~640 |
| scale 0.5 (this mod) | 400x300 | ~160 |

That is **75% fewer tokens per screenshot**. Large headings stay readable at 0.5, but small text gets blurry. For that, Claude zooms on a region or passes `scale: 1`.

## Known caveat

In auto permission mode, a hook that rewrites a tool's input makes Claude retry that call once. The prompt rules tell Claude to always pass `scale` itself, so the hook has nothing to rewrite.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install lean-browse --marketplace Python736/lean-browse
```

Answer `y` to add the marketplace, then choose a scope.

From a shell:

```
claude plugin install lean-browse --marketplace Python736/lean-browse
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, then **Add marketplace** with `Python736/lean-browse`, then **Add plugin**.

## License

MIT
