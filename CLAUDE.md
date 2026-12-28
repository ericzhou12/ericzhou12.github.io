on a new session, do not fully read the codebase; here is the summary:

portfolio is 3 static pages plus one page per post: home (name, portrait, bio, links; /about forwards here), writing (list of the posts array; each post opens at /writing/[id] with no ocean background), projects.
deployed to github pages as a next static export (.github/workflows/deploy.yml); no server routes.

src/components/ — site-header (sticky nav, ascii waves as its bottom border), nav-links (client, active link), theme-toggle (client; sets data-theme on html, saved in localStorage), page (title + column wrapper), moved (forwarding page for an old address)
src/features/{home,writing,projects}/ — one component per page; writing also has post-view (a single post; plain posts use `body` in content.ts, rich ones are a component registered in post-view's richBodies, e.g. scaling-q3/ with its figures, box-essay, ink-press/ which renders article.json blocks with svg charts drawn in charts.tsx and a client replay that fetches public/ink-press-replay.json; both json files are split from the hugging face space's data.json), aside (numbered margin note, right of the column on wide screens, dim until hovered) and box-figure (client; clickable isometric box graphic used by a post via its `graphic` field)
src/features/projects/ — fleet (client; top-down ascii boats sized to their titles, cabin colour per boat, click bobs + fires a `splash` window event then opens /projects/[id]), project-view (full project page like a post, no ocean background; optional `pdf` iframe and `writeup` post body)
src/features/ocean/ocean.tsx — ascii ocean background (waves, swimming fish + hammerhead, seafloor with seaweed and tripod fish); css-only animation, keyframes in globals.css; every fish links to wikipedia (lanternfish has pulsing lights, barracuda lunges on hover) (content layer lets clicks through except on text); sea-clock.tsx ties fish positions to the wall clock so they persist across loads; water.tsx (client) is the projects page water: a character grid running a wave simulation that the cursor and `splash` events disturb, keeping `data-dry` elements clear; bubbles.tsx (client) trails ascii bubbles behind the cursor on Underwater pages
src/lib/ — content.ts (all site copy, single source of truth), boot-script.ts (inline pre-paint script: theme + fish clock)
src/app/ — routes only; each page wraps its feature in Underwater (fish + seafloor) or Surface (top-down water, projects only); globals.css (all css; theme = data-theme on html, defaulting to the system setting)

link previews: each post's card (og/twitter tags) is built in app/writing/[id]/page.tsx from its `summary` in content.ts and public/og/<id>.png, a screenshot of the top of the post made by scripts/og-images.mjs; rerun it after changing a post's title or opening, and for every new post.

plain hrefs to files in /public need the NEXT_PUBLIC_BASE_PATH prefix (see home.tsx).

minimize comments, comment lines only on logically complex or complicated changes.

do not run shell cmds unless specified to do so, summarize what was completed once finished
