# ericzhou12.github.io

[![CI](https://github.com/ericzhou12/ericzhou12.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/ericzhou12/ericzhou12.github.io/actions/workflows/ci.yml)

My personal site, live at **[ericzhou12.github.io](https://ericzhou12.github.io)**. It is a static Next.js export set in an ocean drawn with plain text characters: no canvas, no animation library, and no runtime dependencies beyond Next and React.

<a href="https://ericzhou12.github.io">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/ocean-dark.gif">
    <img alt="Home page: ASCII fish swim behind the name while seaweed sways on the seafloor; the barracuda lunges when the cursor reaches it" src="docs/ocean-light.gif">
  </picture>
</a>

## The ocean

Everything in the water is text in a `<pre>`, moved by CSS transforms ([`ocean.tsx`](src/features/ocean/ocean.tsx), keyframes in [`globals.css`](src/app/globals.css)).

- **Waves** loop without a seam because each row shifts by exactly one pattern width, measured in `ch`.
- **Fish keep their place.** Position is a function of the time of day, not of page load. A script in the page stores the current time in a CSS variable, `--now`, and each swim animation subtracts it from its delay. Reload the page, or open a second one at the same window size, and the hammerhead is where it should be. This is the only JavaScript the animation needs.
- **Every fish is a link** to its Wikipedia article. The page content sits above the water but passes clicks through, except on its own text, so you can catch a fish behind the layout. The lanternfish's lights pulse out of step, and the barracuda lunges on hover.
- **Reduced motion** pauses the waves, fish and seaweed in place instead of removing them.

## The fleet

<a href="https://ericzhou12.github.io/projects/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/fleet-dark.gif">
    <img alt="Projects page: one ASCII boat per project; a clicked boat bobs, sends out a ripple and opens its project page" src="docs/fleet-light.gif">
  </picture>
</a>

Projects are boats seen from above ([`fleet.tsx`](src/features/projects/fleet.tsx)). The bow and stern never change; the hull stretches to the width of the title, so a new project gets a boat that fits without any new art. A click bobs the boat and sends out a ripple before the page opens; modified clicks (new tab, new window) behave as usual.

## The writing

<a href="https://ericzhou12.github.io/writing/the-ink-press/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/chart-dark.png">
    <img alt="A line chart inside a post, with a crosshair and tooltip on the hovered point" src="docs/chart-light.png">
  </picture>
</a>

- **Charts are SVG drawn from JSON.** [`charts.tsx`](src/features/writing/ink-press/charts.tsx) implements four forms (bars, lines, rows, stacked) with no chart library. They measure their container, take their colours from the theme, and carry a text description built from the same data for screen readers.
- **A replay** at the end of [The Ink Press](https://ericzhou12.github.io/writing/the-ink-press/) plays back recorded model replies side by side, over their recorded request times.
- **Margin notes** ([`aside.tsx`](src/features/writing/aside.tsx)) sit beside the line that cites them on wide screens, dim until hovered, and fold into the text on narrow ones.

## Theme

The site follows the system setting until you use the toggle, then remembers your choice. A small script embedded in the page ([`boot-script.ts`](src/lib/boot-script.ts)) sets both the theme and the fish clock before first paint, so there is no flash of the wrong colours and no jump in the water. The tab icon switches with the theme.

## Architecture

```
src/
  app/          routes only; each page wraps a feature in its background
  features/     one folder per page: home, about, writing, projects
    ocean/      the animated backgrounds and the fish clock
  components/   header, navigation, theme toggle, page wrapper
  lib/
    content.ts      profile, navigation, posts and projects
    boot-script.ts  embedded script that runs before first paint
```

- [`content.ts`](src/lib/content.ts) is the single source of truth for the profile, navigation, and the post and project lists. Adding a project there creates its boat and its page.
- Plain posts are paragraphs in `content.ts`. Posts with figures, tables or notes are components registered in [`post-view.tsx`](src/features/writing/post-view.tsx).
- There is no server. Renamed posts keep their old address as a static page that forwards to the new one.

## Running it

Node 22, as in CI.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build      # writes the static site to out/
```

To look at the exported site, serve `out/` with any static server, for example `python3 -m http.server -d out`. The build downloads its two typefaces, Fraunces and Schibsted Grotesk, from Google Fonts, so it needs network access.

Each push to `main` runs lint, typecheck and build in [`ci.yml`](.github/workflows/ci.yml), and separately builds and publishes to GitHub Pages through [`deploy.yml`](.github/workflows/deploy.yml).
