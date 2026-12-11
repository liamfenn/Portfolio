# Colophon

Built with Next.js 16, Tailwind CSS 4, and TypeScript. The current homepage is set in ABC Oracle and ABC Otto. Deployed on Vercel.

Weather data from OpenWeatherMap. Now playing from the Spotify API. Designed and developed by Liam Fennell with assistance from Claude.

Working on the site: start with [`AGENTS.md`](AGENTS.md) (rules for people and coding agents), then
[`docs/progress.md`](docs/progress.md), [`docs/workflow.md`](docs/workflow.md), and
[`docs/design-principles.md`](docs/design-principles.md).

## Design tokens

Edit `src/app/tokens.css` to change the homepage's shared colors and typography.
Use these variables in component styles instead of adding raw color or type values.

- Text colors: `--text-primary` (#000000), `--text-secondary` (#4D4D4D),
  `--text-muted` (#777777), and `--text-green` (#1ED760).
- Fills: `--bg-fill` (#FFFFFF), `--bg-secondary-fill` (#F6F8FA),
  `--bg-green-fill` (#1ED760), and `--bg-purple-fill` (#5343EB).
- The site follows `prefers-color-scheme` without a public theme toggle, including before hydration and without JavaScript. Dark mode starts at #181620 and uses white ink at 92% / 70% / 53% for primary/secondary/muted text, plus a 4.5% white surface. Colorful accents, bot eyes and playful palette effects use their original colors at full opacity in both themes. Shared roles keep the purple base visible through the hierarchy. The debug-only Theme control cycles System → Dark → Light and resets on reload; browser chrome colors follow the effective theme.
- Borders, shadows, and translucent overlays derive from those roles with opacity. Marquee fades use `--bg-secondary-solid-fill`, the opaque equivalent of the secondary surface, to avoid a second translucent layer in dark mode.
  White accent logos use `--text-on-accent`, which stays white in both themes.
- Fonts: `--font-oracle` and `--font-otto` bind to the loaded font files.
- Primitive type values: 15px body text and 14px captions on desktop;
  14px body text and 13px captions on mobile; regular weight and family tracking.

Apply one class from `src/app/text-styles.css` to get the whole text style.
Colors remain independent so the same style can use primary or secondary text.

| Style class | Font | Desktop size / leading | Mobile size / leading |
| --- | --- | --- | --- |
| `text-bodySerif` | Otto | 15px / 20px | 14px / 18px |
| `text-bodySans` | Oracle | 15px / 20px | 14px / 18px |
| `text-captionSerif` | Otto | 14px / 19px | 13px / 18px |
| `text-captionSans` | Oracle | 14px / 19px | 13px / 18px |

These are the four named styles, including the palette lab and inspector UI.
All use weight 400. Serif styles track at -2%; sans styles track at -1%.
Change a named style's `--type-*` bundle to update its family, size, weight,
and leading together. Email and social links use bodySerif on desktop and mobile. Project details,
project dates, and the player's listening status and time use captionSans.

Shared loading surfaces use `Skeleton` and `SkeletonText` in `src/components/skeleton.tsx`.
Images, the profile photo, and initial album art show a subtle gray sweep until loaded. Video tiles
keep that skeleton until their first frame is presented, then retain the current picture through buffering
and resolution upgrades. Posters remain available for reduced motion, data saving, failed/blocked
playback, and no JavaScript. Text skeletons
cover initial track/time/weather gaps; cached track data stays visible during refreshes. Missing project
assets remain static placeholders. Reduced motion removes the sweep, image failures stop it, and
no-JavaScript visitors see available images and static fallback copy. Timing, fill roles, and line height
live in the `--skeleton-*` tokens. Run `node scripts/check-loading-states.mjs [origin]` with the optional
Playwright browser setup to verify delayed resources, failures, cached images, and no-JS behavior.

The built-in inspector is a debugging tool: on in local development and on
previews, never in production. Open a page with `?inspect=off` to turn it off in
that browser (it's remembered) and `?inspect` to turn it back on. When off,
`InspectableText` renders plain text.

On the redesigned homepage, click the avatar in the header to show or hide the inspector panel in development/previews. Palette-lab access lives here. Other pages retain their existing inspector access.

The redesigned homepage displays **all eleven filled projects, with no blank placeholders**, including Shop’s Developer icons (Q4 26, placeholder description with no stack or contributors), Shopping agent for Milktooth (Q1 26, Next.js and OpenAI API) and two separate Blink previews for Milktooth (Q4 26, UIKit and Metal). The existing project IDs, media, and credits are retained. `ProjectFeed` filters the registry to entries with media.

The December layout on `portfolio-v5-navigation` uses a centered 640px desktop frame. Project media spans that frame. Work/Info reading text and collections have a 12px leading inset inside the resting header's portrait/name section, leaving the tab column clear. Contacts and footer rows span the frame with 12px insets on both sides; regular Spotify strips span the frame with a 12px trailing clock inset. A shared header measurement tracks font and tab-spacing changes. Mobile keeps full-bleed media and 12px text gutters. Work starts with the linked Shopify/Shop and OpenPurpose/Bird/Plasticity profile plus “Questions? Get in touch.” The curated eleven media nodes stay mounted. Spacing is 44px between desktop sections and 32px on mobile, with 8px / 4px media gaps.

The resting header has a gray identity field, Work/Info and a square bot shortcut, with consistent 4px gaps by default. The portrait uses the supplied dark photograph in dark mode through a native picture source, including first paint/no-JavaScript and the debug override; the original light portrait remains the light-mode source. Its grid layout and native selected fills work without JavaScript. The unselected bot shows the page background, white in light mode. Above project media, the avatar and tabs share the fade/shrink/blur exit and the bar becomes a linked company with a trailing quarter/year. The date fades/grows/unblurs after the bar expands. It uses the reference’s 94% page scrim and 2px blur, shared type metrics and the Safari-safe 5px mobile inset.

Info defaults to the Figma 756:14525 layout: inset biography and Cosmos collections, contacts, the original full-width Spotify strip and the regular footer. The strip’s trailing clock has the same 12px edge inset as the regular Home player. Home keeps its regular Spotify strip and footer, without a listening blurb. The existing shared text/color tokens, approved collection counts and 32px desktop / 28px mobile covers remain.

On Info only, Debug → Info listening switches Original / Compact. Compact places the short listening blurb and collection-style Spotify row under the collections and removes only Info’s footer. It works on desktop/mobile, persists across tabs and resets to Original on reload. The compact row retains track links, artwork swaps, marquee, playback clock and Spotify green. The single globe controller moves between Home, original Info and Agents; switching Info to Compact cancels an active swarm and removes that view’s globe.

Debug has one shared Content width toggle (Header / Full). It changes reading content inside the 640px frame without resizing project media. Agents keeps its original 700px desktop reading frame by default; the independent Agents width toggle opts into the other pages' frame and content-width rule. Hairlines remain desktop-only and are on by default on Work, Info and Agents. The existing debug control can compare that with the previous Info/Agents scope. They paint above page fills and below the header; Agents keeps its 700px width with shared 12px row insets. All debug choices persist across tabs and reset on reload.

The bot links to `/agents`. That header retains the leading portrait beside `liam.md` and highlights the bot tab. The portrait opens the hidden debug menu on desktop and mobile. Work, Info and Agents share arrow-key navigation and deliberate, bounded horizontal mobile swipes; vertical scrolling, pinch zoom, controls and browser edge gestures keep native behavior. The selected fill slides for 180ms without bounce. Run `node scripts/check-portfolio-navigation.mjs [origin]` for layout, Info widths, retained media, navigation and no-JavaScript links, and `node scripts/check-portfolio-theme.mjs [origin]` for system preferences, live theme changes, debug overrides and agent identity in both browsers.

The views have real URLs: Work at `/`, Info at `/info`, and the agent reading view at `/agents` (legacy `/ai` redirects permanently). Client navigation retains the header and media; no-JavaScript visitors get the same route-specific content. The scroll position resets between panels after the outgoing content exits. Content hands off one panel at a time: a 90ms exit followed by a 180ms entry, with no overlapping text or first-load animation. The default uses a small 0.5% shrink, 1px blur and fade. The debug menu switches between that effect and a 24px directional slide by itself; the effects are never combined. Reduced motion switches immediately.

## Agent reading view

The `liam.md` header uses Otto. `/agents` uses self-hosted Geist Mono (`public/fonts/GeistMono-Regular.ttf`, OFL license alongside it). `text-bodyMono` is the agent view’s additional style. Geist’s larger lowercase gets a 0.94 optical-size correction (14.1px desktop / 13.16px mobile) while keeping the body’s 20px / 18px line spacing. The four original styles retain their metrics. The correction is `--type-mono-optical-scale` in `tokens.css`, and still follows the shared text-size preview.

| Endpoint | Contents |
| --- | --- |
| `/agents` | Server-rendered reading view, project index, downloads and copy action |
| `/llms.txt` | Profile and links to individual project Markdown |
| `/llms-full.txt` | Complete portfolio, descriptions, credits and every media rendition |
| `/profile.json` | Structured profile, projects, metadata and media manifest |
| `/projects/<id>.md` | A single published project with its files |
| `/robots.txt`, `/sitemap.xml` | File and page discovery |

The reader opens with a short explanation and then adapts the complete Info biography, approach and reference collections before the projects. `portfolioBioParts()` in `portfolio-profile.ts` supplies the same linked role paragraph to Work, Info, `/agents` and Markdown; approach, references, contact links and collections also share their source data. Projects still come from the curated feed registry. Update those sources instead of copying content into the agent page so future site edits carry through automatically. Interiors uses its explicit `https://www.cosmos.so/notliam/interiors1` destination.

The filename/encoding toolbar is omitted. Raw Markdown, download and copy actions remain in an accessible, visually hidden navigation group that reveals on keyboard focus; direct file URLs, metadata alternates and HTTP Link discovery remain available to agents. The visible Files section links the full text and JSON manifests.

Projects remain grouped by company in native, initially collapsed disclosures. Opening one reveals descriptions, tools, credits and primary file links without a list of sizes. Logical line numbers now appear on desktop and mobile, with compact responsive gutters that fit three digits and use a 12px desktop / 6px mobile number-to-content gap. Project summaries follow the shared body leading (20px desktop / 18px mobile) without extra mobile minimum-height gaps. Desktop retains its 0.5px full-height side lines and gray hover strips; mobile omits those decorations. Full media manifests remain in the exports.

The bot changes directly without the album artwork’s pixel transition; the leading portrait remains visible on `/agents`. The default uses the page background when unselected and a 12% tint of the eye color when active, with palette-colored eyes that blink and look around; every entry picks a fresh color, and closed blinks advance it. Unselected hover rapidly cycles eye colors in 90ms steps, holding the eyes open instead of blinking. Selecting the tab stops this hover feedback immediately; selected hover preserves the normal blink animation, whose tint uses the same SVG clock as the eyes. Reduced motion freezes this feedback. The debug menu cycles Original, Inverted and Changing background. Inverted keeps the shared page/selected surface and colors the eyes; they change palette color at each closed blink without replaying the artwork swap. Changing background keeps white eyes and changes the palette fill on each blink. The inverted eye colors use the legible glyph palette. Reduced motion uses a still face and skips the swap.

`src/lib/agent-portfolio.ts` generates the exports from the same curated projects as the feed. Public profile/contact facts are in `portfolio-profile.ts`. The document is a draft: missing descriptions remain explicit and absent contributor lists do not imply solo work. No private notes or unverified outcomes are exported. Images and video files remain served from their existing locations. Blob download URLs add `?download=1`; videos are never embedded in the agent view.

`src/proxy.ts` redirects recognized OpenAI, Anthropic and Perplexity crawler/fetcher tokens to `/agents`, and negotiates explicit `Accept: text/markdown` requests to `/llms-full.txt`. This selects a public reading format; it is not identity verification or access control. Redirects skip file/API/asset paths and client navigation, use 307/private no-store, and vary on User-Agent and Accept. HTTP Link headers and ordinary HTML/robots links cover unknown agents. Existing Vercel deployment protection still applies to the branch preview.

The document ends with a numbered Markdown footer: a quoted Spotify track/artist block and text progress meter, office/copyright/local time/weather details, the colophon, and an `<!-- EOF -->` row with the letter globe and a back-to-top link. The link works without JavaScript; live fields use useful static fallbacks. One retained globe controller moves between the regular Home/Info footers and the Agents footer. Compact Info omits its slot; leaving a view or changing that layout cancels an active swarm. `PortfolioLiveData` shares one Spotify and weather subscription across all three views; the standalone player/footer still support the 404 and video-lab pages.

Run `node scripts/check-bot-interactions.mjs [origin]` for direct tab changes, hover colors, synchronized selected tint, blink override, touch and reduced motion. Run `node scripts/check-agent-footer.mjs [origin]` for shared request counts, live/paused states, long text, no-JavaScript links, optical x-height/leading, the retained Agents globe and reduced motion. Run `node scripts/check-agent-editor.mjs [origin]` for desktop/mobile reader treatment, disclosures, animated avatar swaps, per-visit colors, the three debug choices, inter-tab hit areas and reduced motion. Run `node scripts/check-agent-portfolio.mjs [origin]` for routes, no-JavaScript rendering, typography/padding, history, media retention, exports, downloads and crawler redirects in Chrome/WebKit. `npm test` covers the generator and negotiation rules. The layout stays in `src/app/(portfolio)/layout.tsx`; its small page files provide route metadata while the layout retains the panels.

## Design inspector

It works on the homepage and the palette lab:

- **T** cycles content → text style → font size / line height → content (for example, `15 / 20`, in pixels).
- **O** cycles content → color token → hex → content. (C is taken by the Vercel
  toolbar's comment shortcut on previews.)
- **P**, **M**, and **G** draw padding, margins, and gaps; **S** draws all three.
  Each cycles vertical → horizontal → off. The 8px page frame is its own purple layer.
- **F** previews the page in one typeface: every serif style (bodySerif,
  captionSerif) swaps to its sans counterpart. Press again to
  restore. It works alongside the other modes.
- **H** (or tapping the avatar) hides or shows the floating panel, even with no mode active.
- **Skeleton preview** keeps the real loading sweep visible over media and dynamic music/weather text
  even after loading finishes. Switch it off to reveal the current content immediately; it resets off
  on reload. Available in the hidden avatar menu, with reduced-motion preferences respected.
- The Work intro has the linked current/previous role paragraph and a mailto contact prompt. Info expands that profile into four paragraphs; the design-harness paragraph was removed in Figma 746:14423.
- **Page transition** chooses shrink / fade / blur (default) or slide alone, with no combined mode.
- **Theme** cycles System, Dark and Light, with no persistent visitor setting or public toggle.
- **Bot colors** previews changing palette eyes on the page/selected surface (default), white eyes on a fixed palette background, or white eyes on a changing palette background. The rejected mono-tab experiment has been removed.
- **Tab spacing** previews consistent 4px spacing between the identity block and tabs, and between tabs on desktop/mobile. Link hit areas meet across the gaps while the selected fill continues to slide. These experiments reset on reload. The 4px spacing option now starts enabled to match the current frame.
- **Extra bottom space** in the avatar menu sets desktop page bottom padding to 32px instead of 8px
  (48px below the footer content instead of 24px).
  It starts off on each page load and does not affect mobile.
- **Escape** restores content. Switching families starts at that family's first
  view. Shortcuts ignore editable fields and modifier keys.

Use `InspectableText` for new visible text, inside its text-style class. Its
original React content stays mounted, and transitions share the header's glyph
effect. Pair text color declarations with `--inspect-color-token: text-primary`
so the inspector reports the semantic token; unmatched colors show `unassigned`.
The inspector reads rendered font metrics and color values at the current width.
Labels retain the original text styling without added backgrounds or swatches.
The intro is inspected as one paragraph, using its shared bodySerif style and base color.

The homepage no longer imports the earlier focused view or card overlay components. Their helpers and historical checks remain for the earlier redesign; use `check-portfolio-navigation.mjs` for the current homepage.

The palette lives in `src/lib/palette-toy.ts`, independent of UI colors: 29
colours kept from a 64-colour, full-spectrum quiz (pinks and raspberries,
periwinkles through amethysts, light aquas and greens, highlighter yellows). It
colours the globe, the exit ring and the swarm's
colour glitch. Colours under 1.5:1 on white (the yellows) sit out glyph effects, where they would vanish. `?palette-lab` → **Colors**
reruns the quiz locally: each colour is previewed as type and glyphs on white
(Y/N or arrow keys, Backspace to undo), then a final cut; **Copy settings**
exports the result to bake in as the new default.

Text links repeatedly flash one to three random alphabetic graphemes while hovered or keyboard-focused, never more than 60% at once. The 90ms flashes have random 40–100ms pauses, use the globe’s legible palette, and stop immediately on mouse-out. Native text stays intact via CSS Custom Highlights, beneath the swarm’s masks. Reduced motion disables the flashes; unsupported browsers retain ordinary hover dimming. The contact links also work with inspector display:contents wrappers enabled. The song timestamp opts out with `data-hover-glitch-skip`; alongside the track text, the Spotify block flashes while playing and its icon flashes when idle. The tiles stay mounted in one curated DOM order across Work / Info tab changes. Marks flash on about a third of pulses (`--link-glitch-mark-chance`). Timing and density live in `--link-glitch-*` tokens.

The globe and exit ring use their own quiet ripples: a scattered subset of glyphs flickers from a random origin every couple of seconds at rest, and hover or keyboard focus shortens the gaps and colors more of them. This matches the v3 branch.

A 44px globe of orbiting characters sits in the middle of the footer on desktop
and centered below it on mobile. Tapping it bursts the globe and frees about
70% of every letter on the page, including letters scrolled out of view, which
enter from the nearest screen edge or a random side: all from the sides on mobile, about 40% on desktop (`--glyph-side-entry-share`). Letters pop out of their text at their own moments
over about a second and a half, float loose for a while, then are sucked in at
their own pace and strength before relaxing into the swarm. Their original spots
go blank while the text stays mounted and current. Each blank is tied to its
character position rather than a text node, so it survives re-renders: menu labels
that rewrite themselves on hover stay masked, and when the song or clock changes,
a floating letter quietly becomes the new character at its place (after the text
has held still for a moment, so scrambles pass by). If a new title is shorter,
letters without a place fade into the end of the line on exit. Twelve of its characters
stay behind as the exit: a flat ring of glyphs around an empty centre, like a
stroke, turning slowly clockwise. The swarm keeps a small clear pocket around it
so it always reads.

While the swarm is active, first hovering a sort/grid menu option or revealing a project's title and date releases a few
more letters into it. These hover-only labels stay intact until revealed, then their letters pop out and
color-glitch with the same capture motion. Each label keeps the same missing characters for that party,
including across dropdown remounts and repeated mobile taps, without donating more on re-entry. On exit,
these extra copies fly offscreen while labels restore at once; permanent page letters still glide home normally.
Party mode temporarily allows custom text highlights on project cards, menus, the player, and footer;
a selection guard still blocks manual text selection. The temporary overrides disappear when the party ends.
`node scripts/check-party-hover-masks.mjs [origin]` verifies painted project-label gaps and cleanup in WebKit;
set `PARTY_BROWSER=chromium` to check Chromium too.

The swarm has no downward gravity. It floats in a loose zone that trails the
cursor lazily and sways a little. Each letter circles its own spot in the zone and
keeps some room from its neighbours, so the cloud flows and bumps without packing
into one shape; strays past the edge are drawn gently back, and a small pocket at
the cursor stays clear. Moving the cursor through the swarm pushes letters away
and they float back. On touch, a flick, or a vertical drag from open space, still
scrolls the page (and the finger pushes letters as it goes). A touch that starts
on the swarm, rests before moving, or starts sideways is play: the page holds
still for that touch so you can draw through the letters. Lifting the finger lets the swarm drift to the centre.

The ring (or the Esc key) mirrors the entry: each letter loosens and floats free for
a moment, then glides home on a spring at its own speed. It arrives just off its
slot, still a little tilted and turning, then settles the last few pixels on its own
short ease and reappears in its text. Like the entry in reverse, the globe's own letters come home last, flying back into their exact spots as the ring folds back into the globe. Reduced motion
disables the toy.

Open `?palette-lab` and choose **Glyphs** to tune how many letters are pulled in,
anchor pull, pointer push, bounce, ambient drift, and spacing. Preferences stay
local. Matter.js preloads when the globe is hovered, focused, or touched.

## Spotify authorization

Spotify development-mode refresh tokens expire after 180 days. To reconnect the
music widget, make sure the redirect URI in `.env.local` is registered in the
Spotify developer dashboard, then run:

```bash
npm run spotify:authorize
```

Open the printed authorization URL. After approval, the local callback updates
`SPOTIFY_REFRESH_TOKEN` in `.env.local` without printing it. Rotate the matching
Production environment variable in Vercel and redeploy the current release.

The color strip and its placement controls have been removed. The music player always shows its numeric timer. The globe, swarm, color glitches, and palette lab retain their existing palette.

## Adding project videos

Keep the original high-quality, tagged SDR master and its frame rate. `npm run media:import -- /path/to/master.mp4 --id project-id --alt "Project interaction prototype"` preserves 60fps sources, generates responsive H.264 and posters, validates and uploads immutable files, and updates the imported registry. Use `--local` for an unpublished check. See [`docs/media-workflow.md`](docs/media-workflow.md) for options, playback limits, and device validation.

Every project video uses the same 640/800/1200/1600px ladder (without upscaling), CDN registry, source-rate policy, and poster sizes. `npm run media:audit` checks current delivery; tests enforce the published ladder and CDN policy. Hidden grid videos pause while Info is active and retain their media nodes for the return to Work. The [measured media audit](docs/media-audit.md) records smaller-rendition savings, quality comparisons, and source limitations. Send original exports for new projects; the import workflow handles optimization.

For transparent Ultramock exports, keep the original VP9 WebM and add `--alpha` on macOS. This produces VP9 and HEVC alpha videos, matching-background H.264 fallbacks, and transparent posters. Both Blink previews, Baskets, and Bottom search use this path. Desktop and mobile verify decoded transparency; desktop also checks codec smoothness estimates. Mobile uses measured frame drops rather than rejecting a working decoder on a pessimistic Safari estimate. Ready alpha video and its retained upgrade frame scroll above the homepage header, while the tile backing, loading skeleton and opaque fallbacks remain below it. Mobile shares the same transparency and theme-aware secondary backing; unsupported or slow decoders retain the H.264 fallback. New `--alpha` imports inherit this behavior automatically. Full workflow and validation notes are in the media guide.

Video tiles suppress native long-press callouts and text selection; there is no custom media menu. Real image tiles retain native image callouts and hit testing. Ordinary mobile taps still expand tiles. Text selection is also disabled on the globe/exit control and Spotify bar, while the intro and other page text remain selectable.
