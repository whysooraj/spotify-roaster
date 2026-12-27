# DESIGN SPECIFICATION: SPOTIFY ROASTER

## 1. Visual Identity & Design Philosophy
Spotify Roaster is a dark, direct music taste roaster built around Spotify's listening surface: obsidian backgrounds, crisp hairline borders, restrained green accents, and short, plain-spoken roasts.

### Core Principles
- **Editorial & Grounded:** No floaty purple blobs, gratuitous glassmorphism, ungrounded glows, or fake metrics.
- **High Contrast Obsidian Palette:** Obsidian black (`#121212`), elevated card surfaces (`#181818`), subtle dividers (`#27272a` / `zinc-800`), and warm off-white primary text (`#f8f8f6`).
- **Restrained Spotify Accent:** Spotify green (`#1db954`) highlights primary actions and key labels, never full-screen washes. Amber (`#ffaa00`) marks Broke Aux mode and energy bars.
- **Consistent Across Web & Export:** Both the web app and the 1200x630 PNG share card (`src/app/api/og/[id]/route.js`) use the same Modern Obsidian palette and shared archetype helper (`src/lib/archetype.js`).

---

## 2. Design Tokens

### 2.1 Color System
| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `obsidian-canvas` | `#121212` | Root page background, nested data wells |
| `card-surface` | `#181818` | Primary panels, sample cards, roast containers |
| `card-elevated` | `#242424` | Raised controls, subtle pills |
| `border-subtle` | `#27272a` (`zinc-800`) | Structural dividers, card outlines |
| `border-prominent` | `#3f3f46` (`zinc-700`) | Emphasized outlines, input borders |
| `text-primary` | `#f8f8f6` | Primary text and roast quotes |
| `text-secondary` | `#a1a1aa` (`zinc-400`) | Metadata, subheaders, labels |
| `text-muted` | `#71717a` (`zinc-500`) | Secondary hints, indices |
| `spotify-green` | `#1db954` | Primary CTAs, active tabs, accent labels |
| `spotify-hover` | `#1ed760` | Primary button hover state |
| `accent-amber` | `#ffaa00` | Broke Aux submit CTA, energy/obscurity bars |

### 2.2 Typography
| Category | Font Family | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- |
| **Sans / Body** | *Plus Jakarta Sans* | `font-sans` | UI labels, body copy, artist/track lists |
| **Display / Headlines** | *Space Grotesk* | `font-display` | Display headers, listener type titles |
| **Data / Labels** | *Share Tech Mono* | `font-mono` | Numeric metrics (`tabular-nums`), scopes, uppercase section tags |

### 2.3 Spacing & Layout
- **Page Container Max Width:** `max-w-7xl` (1280px) for landing sections; `max-w-[860px]` for results and share views; `max-w-4xl` for sample roast card, Broke Aux form, and FAQ.
- **Section Spacing:** `py-20` on desktop; `pt-12 pb-20 md:pt-20 md:pb-28` for the hero.
- **Card Padding:** `p-6 sm:p-8` for primary panels; `p-5` for metric cards; `p-2.5` to `p-3.5` for track/artist rows.

### 2.4 Corner Radius & Elevation
- **Buttons / Pills / Tabs:** `rounded-full`.
- **Primary Cards:** `rounded-2xl` with 1px `zinc-800` border.
- **Nested Tiles / Metric Cards / Inputs:** `rounded-xl`.
- **Depth:** Flat obsidian planes separated by surface contrast (`#121212` vs `#181818`) and hairline borders, not drop shadows or glows.
- **Focus & Cursors:** Global `:focus-visible` uses `outline: 2px solid #1db954; outline-offset: 2px;`. Enabled controls show `cursor-pointer`; disabled controls show `cursor-not-allowed`.

---

## 3. Content & Honesty Guidelines
1. **No Fabricated Stats:** Never display invented play counts, user totals, rarity percentages, or placeholder `50%` popularity/mood scores. Manual mode and accounts without Spotify audio features omit unavailable bars cleanly.
2. **Natural Roast Voice:** Prompts and sample copy use dry, specific, group-chat phrasing (`src/lib/roaster.js`), avoiding stock internet clichés and em dashes.
3. **Single Archetype Source:** Results pages and `/api/og/[id]` share `src/lib/archetype.js` so web views and downloaded cards always match.
4. **Clear UI States:** Loading, error (inline `role="alert"` instead of browser `alert()`), and missing-roast states stay inside the obsidian surface system.
