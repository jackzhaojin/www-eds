# One figure, four images

`Figure (adaptive)` shows a different image for each screen and theme from one block (since v1.8.4). The first use is the map on `/certifications/`: a wide one for desktop, a tall one for phones, each in light and dark.

## Authoring it

One row per image: a label, then the image with its own alt text. An optional last row holds the caption alone.

| Figure (adaptive, open) | |
|---|---|
| Desktop light | image |
| Desktop dark | image |
| Phone light | image |
| Phone dark | image |

- Labels are read for two words: `phone` (or `mobile`) and `dark`. Anything else means desktop and light.
- Images are optional. A missing dark image falls back to the light one for that screen, and a missing phone image to the desktop one.
- `open` makes a click show the image at full size. `board` adds the white card back.
- There is no card, so an image that should blend in needs the page's exact color behind it: `#F6F4F0` in light, `#131313` in dark, on Jack's theme. The Adobe theme has other page colors.

## How it picks

```mermaid
flowchart LR
  A[Four rows in the document] --> B[figure.js tags each image with the slots it serves]
  B --> C{figure.css: 700px or wider?}
  C -->|yes| D[Desktop image]
  C -->|no| E[Phone image]
  D --> F{Theme}
  E --> F
  F -->|light| G[Light image shows]
  F -->|dark| H[Dark image shows]
```

- Every image stays in the page and CSS shows one. That keeps each one editable in Experience Workspace, and a theme switch needs no reload.
- A hidden lazy image never downloads, so a reader gets one file unless they switch the theme or cross 700px.
- `<picture>` with `prefers-color-scheme` alone was not enough: it cannot see the site's own Light and Dark buttons.
- The banner art (`blocks/hero/page-art.js`) fades out over 90px above a block that follows the hero in the same section.
