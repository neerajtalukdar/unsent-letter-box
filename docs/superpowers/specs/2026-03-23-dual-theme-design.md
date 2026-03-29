# Dual Theme Design: Soft Paper & Midnight Journal

**Date:** 2026-03-23
**Status:** Approved
**App:** The Unsent Letter Box

---

## Overview

Add two visual themes to the app — **Soft Paper** (warm parchment, default) and **Midnight Journal** (deep indigo, dark) — switchable via a sun/moon icon in the top-right corner of every view. The preference persists in `localStorage`.

The current design (dark slate + violet) does not match the emotional tone of the app. The new themes are rooted in the tactile feel of letter-writing: warm paper or candlelight ink.

---

## Themes

### Soft Paper (default)
A warm, daylit aesthetic — like writing on aged stationery.

| Token | Value |
|---|---|
| `--color-bg` | `#faf7f2` |
| `--color-surface` | `#fff9f4` |
| `--color-border` | `#ede6d9` |
| `--color-border-hover` | `#c9b49a` |
| `--color-text-primary` | `#3d2b1f` |
| `--color-text-secondary` | `#9c8572` |
| `--color-text-muted` | `#b0998a` |
| `--color-accent` | `#8a6650` |
| `--color-cta-bg` | `#3d2b1f` |
| `--color-cta-text` | `#fdf8f3` |
| `--color-reflection-bg` | `#f5ede0` |
| `--color-tab-bg` | `#ede6d9` |
| `--color-tab-active` | `#ffffff` |
| `--color-error` | `#b45309` |

### Midnight Journal
A deep, nocturnal aesthetic — like writing by candlelight at 2am.

| Token | Value |
|---|---|
| `--color-bg` | `#0c0a18` |
| `--color-surface` | `#110e24` |
| `--color-border` | `#1e1535` |
| `--color-border-hover` | `#2d2050` |
| `--color-text-primary` | `#ede9fe` |
| `--color-text-secondary` | `#c4b5fd` |
| `--color-text-muted` | `#4a3d6e` |
| `--color-accent` | `#7c5fa0` |
| `--color-cta-bg` | `#5b21b6` |
| `--color-cta-text` | `#ede9fe` |
| `--color-reflection-bg` | `#130f28` |
| `--color-tab-bg` | `#1e1535` |
| `--color-tab-active` | `#2d1f50` |
| `--color-error` | `#f87171` |

---

## Architecture

### CSS Variables (approach A)

All semantic color tokens are defined as CSS custom properties on `[data-theme]` selectors in `globals.css`. The `<html>` element carries the `data-theme` attribute. Tailwind arbitrary value syntax (`bg-[var(--color-bg)]`) is used in components.

```css
/* globals.css */
[data-theme="paper"] {
  --color-bg: #faf7f2;
  /* ... */
}
[data-theme="journal"] {
  --color-bg: #0c0a18;
  /* ... */
}
```

Default is `paper` — set as the initial `data-theme` on `<html>` in `layout.tsx`.

### ThemeToggle Component

New file: `components/ThemeToggle.tsx`

- Reads initial theme from `localStorage` key `unsent_theme` (falls back to `"paper"`)
- On mount, applies `data-theme` to `document.documentElement`
- Clicking toggles between `"paper"` and `"journal"`, updates both the DOM attribute and `localStorage`
- Renders a `☀️` icon when in journal mode (click → paper), `🌙` when in paper mode (click → journal)
- Positioned: absolute top-right, rendered inside each view's top bar area

### Layout

`app/layout.tsx` sets `data-theme="paper"` as the default on `<html>`. To prevent a flash-of-wrong-theme for returning users who chose Midnight Journal, a small blocking inline `<script>` is added inside `<head>` in `layout.tsx`. This script runs synchronously before first paint, reads `localStorage.getItem('unsent_theme')`, and sets `document.documentElement.setAttribute('data-theme', ...)` — so the correct theme is applied before the browser paints anything.

### Component Refactoring

All three components (`LetterBox.tsx`, `Compose.tsx`, `LetterView.tsx`) are refactored to:
1. Replace all hardcoded Tailwind color classes with CSS variable references
2. Use Georgia serif font consistently for letter content and titles
3. Use updated copy: tagline becomes *"Letters that live only in your heart."*
4. Letter items use italic previews, uppercase small-caps recipients
5. The top-right corner of every view renders `<ThemeToggle />`

---

## Component Changes

### `globals.css`
- Remove the existing `@theme inline` block (currently registers `--color-background` and `--color-foreground` as Tailwind tokens) — these tokens are replaced by the new semantic variables
- Remove the existing `--background` / `--foreground` CSS variable declarations
- Remove the existing `@media (prefers-color-scheme: dark)` block that overrides `:root` variables — leaving it would override `body { background: var(--background) }` on dark-mode systems regardless of chosen theme
- Add `[data-theme="paper"]` and `[data-theme="journal"]` blocks with all tokens from the Themes section
- Set paper colors as `:root` defaults (fallback for SSR before the inline script fires)
- **Typography:** Georgia serif is used only for letter content and headings (titles, letter body text, textarea, reflection). Geist Sans (already injected via `layout.tsx` CSS variable) remains for UI chrome: labels, metadata, button text, navigation. This preserves the distinction between "writing surface" (serif, emotional) and "interface" (sans-serif, functional). Implement by applying `font-family: Georgia, serif` selectively in component className, not on `body`.

### `app/layout.tsx`
- Add `data-theme="paper"` to `<html>`
- Add a blocking inline script inside the JSX `<head>` block using `<script dangerouslySetInnerHTML={{ __html: "..." }} />` — **not** `next/script`. In the App Router, `next/script strategy="beforeInteractive"` is hoisted to `<body>` and does not block paint, defeating flash prevention. The raw `dangerouslySetInnerHTML` approach renders as a true blocking inline script before first paint. The script body: `var t=localStorage.getItem('unsent_theme');if(t)document.documentElement.setAttribute('data-theme',t);`
- `<ThemeToggle />` is rendered per-view rather than in the root layout. The layout body is a passthrough with no visible chrome of its own, so there is no reliable anchor for top-right positioning relative to the content area. Each view owns its own toggle placement.

### `components/ThemeToggle.tsx` (new)
- Client component
- `useEffect` on mount: read `localStorage`, set `data-theme`
- Click handler: toggle theme, persist to `localStorage`
- Returns a small circular button with sun/moon icon

### `components/LetterBox.tsx`
- Replace all `bg-slate-*`, `text-slate-*`, `bg-violet-*` etc. with CSS variable equivalents
- Add `<ThemeToggle />` in top-right
- Update tagline copy

### `components/Compose.tsx`
- Same color refactor
- Add `<ThemeToggle />` in top-right
- Textarea uses Georgia serif, warm line-height (`leading-loose`)

### `components/LetterView.tsx`
- Same color refactor
- Add `<ThemeToggle />` in top-right
- Tabs styled with `--color-tab-bg` / `--color-tab-active`
- Reflection block uses `--color-reflection-bg`

---

## Data Flow

```
localStorage("unsent_theme")
       ↓
ThemeToggle (mount)
       ↓
document.documentElement.setAttribute("data-theme", theme)
       ↓
CSS variables cascade to all components
```

No React context or prop drilling needed. All theming is pure CSS cascade.

---

## Behaviour

- **Default theme:** Soft Paper
- **Persistence:** Theme choice survives page refresh via `localStorage`
- **No flash:** A blocking inline script in `<head>` reads `localStorage` and sets `data-theme` before first paint, so returning users see their chosen theme immediately
- **Toggle icon:** Shows the *opposite* of current theme as a hint (moon = switch to night, sun = switch to day)

---

## Out of Scope

- Animated theme transitions (can be added later with `transition: background-color 0.3s`)
- More than two themes
- System preference (`prefers-color-scheme`) auto-detection
