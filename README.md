# Earheart website

Marketing site for [Earheart](https://github.com/earheart-hq/earheart), built with [Astro](https://astro.build).

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve the built site
```

Node 22 or newer.

## Where things are

| What | Where |
| --- | --- |
| All copy, product facts, download steps | `src/data/site.ts` |
| Colours, type, buttons | `src/styles/global.css` |
| Page shell, header, footer | `src/layouts/Base.astro` |
| Homepage sections | `src/components/*.astro`, assembled in `src/pages/index.astro` |
| Download pages (one template, three OSes) | `src/pages/download/[os].astro` |
| The scroll-drawn red thread | `src/scripts/thread.js` + `src/components/Thread.astro` |

## The thread

One SVG path is rebuilt from the positions of elements marked with `data-a="..."`
(for example `data-a="pill"` on the recorder bar), then drawn as you scroll.
If you rename or remove one of those attributes, the thread stops at that point
and logs `thread: missing anchor ...` in the console. It is hidden under 900px wide.

## Before launch

- Set `release.version` in `src/data/site.ts`. Until it is set, pages show `v[0.0.0]`
  and the download pages do not auto-start a download.
- Real file names for each download in `platforms` (same file).
- Replace the M / W / L boxes in the download section with official platform marks.
- Real GitHub numbers (commits, pull requests, issues): currently placeholders.
  Fetch them at build time from the GitHub API or replace by hand.
- Fill every `Placeholder:` and `Draft:` line, the hotkey, email and socials.
- Screenshots for the install steps.
