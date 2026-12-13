# Layout: the content column

Every page reads in one column, however wide the screen. Section backgrounds (a tint, a dark band, a chapter's accent wash) run to the edges of the window; the content inside them does not.

```mermaid
flowchart LR
  W["Browser window, any width"] --> S["Section: background bleeds edge to edge"]
  S --> C["Content column: 1280px (--container-max), 1200px (--max) on portfolio pages"]
  C --> B["Blocks: text, media, code, explainers, tabs"]
```

## The rule

Jack, 2026-12-12: "content can go full width ONLY with specific requirements and it should not be overriden lightly."

- `styles/styles.css` caps every section's wrappers at `--container-max` with the `--gutter` on each side.
- A template may lift that cap to lay out its own bands (portfolio, presentation and the design docs do). When it does, it caps every block itself. Portfolio chapters cap their story boxes at `--max` and, since v1.8.3, every other wrapper too (`templates/portfolio/portfolio.css`).
- Content wider than the column needs a reason that belongs to the design (a wide data table, a timeline that reads across), a named block variant for it, and Jack's agreement.

## The check

`stardust/scripts/deploy/width-check.mjs` loads every page in the sitemap at 2560 and 3440 px and measures each block's content: the union of its visible text and media boxes, clipped to any scrolling box inside the block, so a carousel's hidden slides don't count. Anything wider than 1280px fails, unless the block is listed in the script's `FULL_WIDTH` with its reason.

```bash
node stardust/scripts/deploy/width-check.mjs http://localhost:3001
node stardust/scripts/deploy/width-check.mjs https://main--www-eds--jackzhaojin.aem.page
```

Run it with any change to a template, a section style or a block's outer box.

## What happened

On 2026-12-12 Jack opened the AEM Rockstar 2024 page on an ultrawide screen: the two explainers and the three code blocks ran almost edge to edge (about 3,200px of 3,440), while the stories around them held 1200px. The portfolio template had lifted the section cap and re-capped only story boxes, frames, cards and carousels. The first sweep of all 51 pages found nothing else past the column.
