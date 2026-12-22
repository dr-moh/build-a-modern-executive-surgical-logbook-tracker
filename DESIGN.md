# Design Brief

## Direction

Surgical Command Center — a dark-first, executive-grade operative logbook that reads like a private surgical theatre: obsidian instrument surfaces, antique-gold instrumentation, and a printed logbook that snaps to crisp black-on-white.

## Tone

Luxury/refined meets clinical precision — the restraint of a sterile instrument tray, not a generic SaaS dashboard.

## Differentiation

An embroidered crest identity (burgundy field, gold thread) translated into UI: gold hairline rules, monospace tabular-numeral data tables, a 12-column Bento dashboard, and a faded crest watermark that vanishes on print.

## Color Palette

| Token       | OKLCH (dark)   | Role                              |
| ----------- | -------------- | --------------------------------- |
| background  | 0.155 0.018 258 | obsidian #090D16 command surface |
| foreground  | 0.945 0.006 250 | warm silver type                 |
| card        | 0.195 0.02 258  | raised slate panels              |
| primary     | 0.762 0.108 82  | antique gold — actions, active   |
| accent      | 0.762 0.108 82  | gold highlight                   |
| muted       | 0.25 0.022 258  | subdued fills, micro-labels      |
| success     | 0.735 0.145 162 | muted emerald — stable/completed |
| destructive | 0.42 0.155 15   | deep crimson — emergency badges  |

Light mode: warm alabaster background (0.981 0.003 247, ~#F8FAFC), ink foreground (0.235 0.018 258), hairline borders (0.918 0.007 247, ~#E2E8F0), deepened gold primary (0.665 0.108 82) for AA.

## Typography

- Display: Space Grotesk — headings, KPI figures, section titles.
- Body: DM Sans — paragraphs, table cells, UI labels.
- Mono: JetBrains Mono — MRNs, dates, case IDs, counts (tabular).
- Scale: hero `text-4xl md:text-6xl font-bold tracking-tight`, h2 `text-2xl md:text-3xl font-semibold tracking-tight`, micro-label `.micro-label` (11px uppercase tracking-widest), body `text-sm`/`text-base`.
- All dates, MRNs, case counts use `.nums-tabular`; data cells use `font-mono`.

## Elevation & Depth

Layered surfaces (background → card → popover) separated by 1px hairline borders (`border-border`, ~rgba(255,255,255,0.08) in dark) and `shadow-panel`; depth via layering and gold hairlines, never glow or neon.

## Structural Zones

| Zone          | Background                              | Border     | Notes                                        |
| ------------- | --------------------------------------- | ---------- | -------------------------------------------- |
| Command bar   | `bg-card`                               | `border-b` | compact: institution, hospital, period, quick actions |
| Content       | `bg-background`                         | —          | 12-col Bento grid, alternate `bg-muted/30`    |
| Sidebar       | `bg-sidebar`                            | `border-r` | nav, gold active indicator                   |
| Footer        | `bg-muted/40`                           | `border-t` | small muted meta                             |
| Landing/Login | `bg-background` + crest watermark       | —          | centered crest badge, motto, gold CTA        |

## Spacing & Rhythm

Dense 16–24px panel gaps, tight 8–12px control grouping, 40–44px data rows — information-dense like Linear/Raycast, never airy filler.

## Component Patterns

- Buttons: 10px radius, gold primary fill with dark text, hairline ghost secondaries; hover brightens + `shadow-panel`, active scales 0.99.
- Cards: 10px radius, `bg-card`, 1px hairline border, `shadow-panel`; KPI cards carry a gold left rule and huge tabular figure.
- Badges: pill, involvement = gold outline, emergency = crimson fill, completed = emerald; uppercase 10px tracking-widest.
- Charts: full hospital names (horizontal bars), no gridline clutter, glassmorphism tooltips (`shadow-tooltip` + `backdrop-blur`).

## Motion

- Entrance: staggered fade-up 300–500ms cubic-bezier(0.4,0,0.2,1) on cards and panels.
- Hover: `.transition-smooth` 300ms on color/shadow/transform.
- Decorative: slow crest glow pulse on landing only; no bouncy easing.

## Constraints

- Dark-first; light mode is a full intentional palette, not an inversion.
- Printed logbook pages always crisp black-on-white via `.print-page`; watermark hidden in print.
- Semantic tokens only — no raw hex/rgb in components; charts use `oklch(var(--chart-*))`.
- Accents limited to gold, emerald, crimson — no rainbow cards.
- Respect `doNotBuild`: no institution duplication/cloning or per-institution archive/export zones.

## Signature Detail

Gold hairline rules plus the faded crest watermark (`.crest-watermark`, 400px, radial vignette mask) behind landing and workspace — a private surgical society's insignia, not a generic dashboard.
