# DESIGN SPECIFICATION: SPOTIFY ROASTER

## 1. Visual Identity & Design Philosophy
Spotify Roaster is an irreverent, sharp-witted music culture utility. It pairs brutal music diagnostics with tactile, physical-world music hardware cues (vinyl records, physical dossiers, and classic Nokia monochrome LCD displays).

### Core Principles
- **Editorial & Tangible:** Avoid generic SaaS tropes (floaty purple blobs, gratuitous glassmorphism, purposeless pulsing badges, ungrounded gradients).
- **High Contrast Obsidian Palette:** Grounded in true vinyl obsidian black (`#121212`), elevated card surfaces (`#181818`), and crisp off-white vinyl typography (`#f8f8f6`).
- **Restrained Spotify Accent:** Spotify green (`#1db954`) is deployed purposefully as an accent for actions, badges, and primary highlights—never as full-screen noisy washes.
- **Dual Personality:** Seamless toggle between the modern high-density **Modern Obsidian Dossier** view and the nostalgic **Nokia 3310 Handheld** emulator with pixelated LCD rendering and monophonic sound.

---

## 2. Design Tokens

### 2.1 Color System

#### Modern Obsidian Palette
| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `obsidian-canvas` | `#121212` | Root page background, deep contrast canvas |
| `card-surface` | `#181818` | Primary dossier panels, evidence cards, containers |
| `card-elevated` | `#242424` | Raised interactive controls, sub-card nests |
| `border-subtle` | `#27272a` (`zinc-800`) | Structural dividing lines, card outlines |
| `border-prominent`| `#3f3f46` (`zinc-700`) | Focused boundaries, evidence headers |
| `text-primary` | `#f8f8f6` | Warm off-white / vinyl sleeve primary text |
| `text-secondary` | `#a1a1aa` (`zinc-400`) | Metadata, subheaders, scope descriptors |
| `text-muted` | `#71717a` (`zinc-500`) | Secondary timestamps, metric labels |
| `spotify-green` | `#1db954` | Primary actions, key callouts, authentic badges |
| `spotify-hover` | `#1ed760` | Button hover state |
| `accent-amber` | `#ffaa00` | Secondary alert, Broke Aux CTA, energy meters |

#### Nokia 3310 Monochrome Palette
| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `retro-green` | `#7aa12c` | Nokia 3310 monochrome LCD lit matrix |
| `retro-dark` | `#050a01` | Nokia LCD pixel ink, hard borders, glyphs |
| `retro-chassis` | `#1a2318` | Matte plastic phone body |
| `retro-border` | `#2b3827` | Bezel edge contours |
| `retro-amber` | `#ffaa00` | Keypad primary action accent |

---

### 2.2 Typography Scale & Hierarchy

| Category | Font Family | Tailwind Class | Hierarchy / Usage |
| :--- | :--- | :--- | :--- |
| **Sans / Body** | *Plus Jakarta Sans* | `font-sans` | Standard UI, paragraph descriptions, evidence rows |
| **Display / Headlines** | *Space Grotesk* | `font-display` | Editorial headers, primary roast quotes, archetype banners |
| **Telemetry / Data** | *Share Tech Mono* | `font-mono` | Scopes, timestamps, percentages, diagnostic codes |
| **Nokia Heading** | *VT323* | `font-heading` | Retro display titles, large score values |
| **Nokia Pixel** | *Press Start 2P* | `font-pixel` | Retro status bar, button labels, CRT telemetry |

#### Type Scale (Modern Mode)
- **Hero Display:** `text-4xl` to `text-7xl` (`font-extrabold`, leading `1.05`, tracking tight)
- **Section Headers:** `text-2xl` to `text-3xl` (`font-bold`, tracking tight)
- **Roast Callout:** `text-lg` to `text-2xl` (`font-medium`, leading relaxed, quotes)
- **Card Subheaders:** `text-base` (`font-bold`, text-white)
- **Body Text:** `text-sm` (`text-zinc-300`, `leading-relaxed`)
- **Metadata / Telemetry:** `text-xs` / `text-[10px]` (`font-mono`, uppercase, tracking-wider)

---

### 2.3 Spacing & Layout
- **Page Container Max Width:** `max-w-7xl` (1280px) for marketing; `max-w-4xl` (896px) for dossier cards and tool stations.
- **Section Spacing:** `py-16` to `py-20` on desktop; `py-12` on mobile.
- **Internal Card Padding:** `p-6` to `p-8` (24px - 32px) for primary containers; `p-3.5` to `p-4` for nested evidence tiles.
- **Grid Density:** Responsive 12-column layout in Hero; 3-column and 4-column balanced card grids for diagnostics and evidence.

---

### 2.4 Corner Radius
- **Pills / Actions:** `rounded-full` (Buttons, segmented toggles, status pills)
- **Primary Dossiers / Panels:** `rounded-2xl` (16px) with clean 1px borders
- **Evidence / Metric Tiles:** `rounded-xl` (12px)
- **Nokia LCD Screen:** `rounded-lg` with 4px hard retro borders
- **Nokia Keypad Buttons:** `rounded-md` / `rounded-lg`

---

### 2.5 Elevation & Borders
- **Modern Obsidian:** Strictly grounded surfaces. We eliminate heavy pseudo-colored dropshadows and ungrounded glows. Depth is communicated via explicit border contrasts:
  - Base: `border border-zinc-800` (`#27272a`) on `#181818` background.
  - Interactive: Hover elevation with `border-zinc-700` and subtle scale (`hover:-translate-y-0.5`).
  - Active: Tactile depression (`active:translate-y-0` or `active:scale-95`).
- **Nokia Retro:** Hard, crisp 3D isometric pixel shadow:
  - `box-shadow: 4px 4px 0px 0px #050a01;`
  - Active: `transform: translate(3px, 3px); box-shadow: 1px 1px 0px 0px #050a01;`

---

### 2.6 Transitions & Interactions
- Standard UI transitions: `duration-150` to `duration-200` ease-out.
- Mode switches: Instantaneous state toggle with chiptune sound feedback (`playBeep('click')`).
- Focus rings: High-visibility accessible outline `focus-visible: outline-2 outline-[#1db954] outline-offset-2`.

---

## 3. Anti-Slop Guidelines
1. **No Gratuitous Blur or Slop Blobs:** Background lighting is restrained to intentional, subtle vignette or eliminated in favor of clean obsidian planes.
2. **No Decorative Pulsing Dots:** Pulse animations are reserved exclusively for active, real-time background processes or real system states.
3. **No Card Soup:** Cards group related evidentiary data into a clear hierarchy: (1) Identity & Severity, (2) Verdict Quote, (3) Quantitative Telemetry, (4) Specific Offending Tracks.
4. **Authentic Materiality:** Materials look like what they represent—either matte vinyl sleeve stock or 2001 monochrome liquid crystal with phosphor persistence.
