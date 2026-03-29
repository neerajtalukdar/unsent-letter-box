# Dual Theme Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Soft Paper (default) and Midnight Journal themes to The Unsent Letter Box, switchable via a sun/moon icon in the top-right corner of every view, with preference persisted in localStorage.

**Architecture:** All colors are defined as CSS custom properties on `[data-theme="paper"]` and `[data-theme="journal"]` selectors in `globals.css`. Components reference colors via Tailwind arbitrary value syntax (`bg-[var(--color-bg)]`). A new `ThemeToggle` client component reads/writes `localStorage` and sets `data-theme` on `document.documentElement`. A blocking inline script in `layout.tsx` prevents flash-of-wrong-theme for returning users.

**Tech Stack:** Next.js 16.2.1 (App Router), React 19, Tailwind CSS v4, TypeScript

---

## Chunk 1: Infrastructure — CSS variables, layout, ThemeToggle

### Task 1: Rewrite `app/globals.css`

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace the file contents**

Write the following as the complete new content of `app/globals.css`:

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

/* Soft Paper defaults — SSR fallback before inline script fires */
:root {
  --color-bg: #faf7f2;
  --color-surface: #fff9f4;
  --color-border: #ede6d9;
  --color-border-hover: #c9b49a;
  --color-text-primary: #3d2b1f;
  --color-text-secondary: #9c8572;
  --color-text-muted: #b0998a;
  --color-accent: #8a6650;
  --color-cta-bg: #3d2b1f;
  --color-cta-text: #fdf8f3;
  --color-reflection-bg: #f5ede0;
  --color-tab-bg: #ede6d9;
  --color-tab-active: #ffffff;
  --color-error: #b45309;
}

[data-theme="paper"] {
  --color-bg: #faf7f2;
  --color-surface: #fff9f4;
  --color-border: #ede6d9;
  --color-border-hover: #c9b49a;
  --color-text-primary: #3d2b1f;
  --color-text-secondary: #9c8572;
  --color-text-muted: #b0998a;
  --color-accent: #8a6650;
  --color-cta-bg: #3d2b1f;
  --color-cta-text: #fdf8f3;
  --color-reflection-bg: #f5ede0;
  --color-tab-bg: #ede6d9;
  --color-tab-active: #ffffff;
  --color-error: #b45309;
}

[data-theme="journal"] {
  --color-bg: #0c0a18;
  --color-surface: #110e24;
  --color-border: #1e1535;
  --color-border-hover: #2d2050;
  --color-text-primary: #ede9fe;
  --color-text-secondary: #c4b5fd;
  --color-text-muted: #4a3d6e;
  --color-accent: #7c5fa0;
  --color-cta-bg: #5b21b6;
  --color-cta-text: #ede9fe;
  --color-reflection-bg: #130f28;
  --color-tab-bg: #1e1535;
  --color-tab-active: #2d1f50;
  --color-error: #f87171;
}

body {
  background: var(--color-bg);
  color: var(--color-text-primary);
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `cd /Users/neerajt/unsent-letter-box && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "style: replace globals.css with dual-theme CSS variable system"
```

---

### Task 2: Update `app/layout.tsx`

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Replace the file contents**

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Unsent Letter Box",
  description: "Letters written. Never sent. Just yours.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="paper"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/*
          Blocking inline script — runs before first paint.
          Reads localStorage and sets data-theme so returning users
          never see a flash of the wrong theme.
          Must use dangerouslySetInnerHTML, NOT next/script —
          next/script strategy="beforeInteractive" is hoisted to <body>
          in the App Router and does not block paint.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `var t=localStorage.getItem('unsent_theme');if(t)document.documentElement.setAttribute('data-theme',t);`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add data-theme default and flash-prevention inline script to layout"
```

---

### Task 3: Create `components/ThemeToggle.tsx`

**Files:**
- Create: `components/ThemeToggle.tsx`

- [ ] **Step 1: Create the file**

```tsx
"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "unsent_theme";
type Theme = "paper" | "journal";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("paper");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const initial: Theme = stored === "journal" ? "journal" : "paper";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggle() {
    const next: Theme = theme === "paper" ? "journal" : "paper";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  return (
    <button
      onClick={toggle}
      aria-label={
        theme === "paper" ? "Switch to Midnight Journal" : "Switch to Soft Paper"
      }
      className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-sm hover:border-[var(--color-border-hover)] transition-colors cursor-pointer"
    >
      {theme === "paper" ? "🌙" : "☀️"}
    </button>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Smoke-test in browser**

The dev server should already be running at http://localhost:3000. Open it and verify:
- Page background is warm cream (Soft Paper)
- No JS errors in the console

- [ ] **Step 4: Commit**

```bash
git add components/ThemeToggle.tsx
git commit -m "feat: add ThemeToggle component with localStorage persistence"
```

---

## Chunk 2: Component Refactoring + Push

### Task 4: Refactor `components/LetterBox.tsx`

**Files:**
- Modify: `components/LetterBox.tsx`

- [ ] **Step 1: Replace the file contents**

```tsx
"use client";

import { useState, useEffect } from "react";
import { Letter, getLetters, saveLetter, deleteLetter } from "@/lib/letters";
import Compose from "@/components/Compose";
import LetterView from "@/components/LetterView";
import ThemeToggle from "@/components/ThemeToggle";

type View = "inbox" | "compose" | "read";

export default function LetterBox() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [view, setView] = useState<View>("inbox");
  const [selected, setSelected] = useState<Letter | null>(null);

  useEffect(() => {
    setLetters(getLetters());
  }, []);

  function handleSave(recipient: string, content: string, reflection: string) {
    const letter = saveLetter({
      recipient,
      content,
      reflection,
      createdAt: new Date().toISOString(),
    });
    setLetters((prev) => [letter, ...prev]);
    setSelected(letter);
    setView("read");
  }

  function handleDelete(id: string) {
    deleteLetter(id);
    setLetters((prev) => prev.filter((l) => l.id !== id));
    setView("inbox");
    setSelected(null);
  }

  if (view === "compose") {
    return <Compose onSave={handleSave} onBack={() => setView("inbox")} />;
  }

  if (view === "read" && selected) {
    return (
      <LetterView
        letter={selected}
        onBack={() => setView("inbox")}
        onDelete={() => handleDelete(selected.id)}
      />
    );
  }

  return (
    <main className="relative min-h-screen bg-[var(--color-bg)] flex flex-col items-center px-4 py-16">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1
            className="text-4xl tracking-tight mb-2 text-[var(--color-text-primary)]"
            style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "normal" }}
          >
            The Unsent Letter Box
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Letters that live only in your heart.
          </p>
        </div>

        {/* Write button */}
        <button
          onClick={() => setView("compose")}
          className="w-full bg-[var(--color-cta-bg)] text-[var(--color-cta-text)] py-4 rounded-2xl transition-colors mb-8 text-sm tracking-wide"
          style={{ fontFamily: "Georgia, serif" }}
        >
          Write a letter →
        </button>

        {/* Letters */}
        {letters.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">📭</p>
            <p
              className="text-lg text-[var(--color-text-secondary)]"
              style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
            >
              Your letter box is empty.
            </p>
            <p className="text-sm mt-2 text-[var(--color-text-muted)]">
              The things you never said live here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest mb-4">
              {letters.length} {letters.length === 1 ? "letter" : "letters"} saved
            </p>
            {letters.map((letter) => (
              <button
                key={letter.id}
                onClick={() => {
                  setSelected(letter);
                  setView("read");
                }}
                className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-border-hover)] rounded-2xl p-5 text-left transition-all"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-[var(--color-accent)] uppercase tracking-wider mb-1">
                      To: {letter.recipient || "Someone"}
                    </p>
                    <p
                      className="text-sm text-[var(--color-text-primary)] line-clamp-2 leading-relaxed"
                      style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
                    >
                      {letter.content}
                    </p>
                  </div>
                  <span className="text-[var(--color-text-muted)] ml-3 flex-shrink-0">→</span>
                </div>
                <p className="text-xs text-[var(--color-text-muted)] mt-3">
                  {new Date(letter.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Verify in browser**

Open http://localhost:3000. Verify:
- Warm cream/parchment background
- Italic serif title "The Unsent Letter Box"
- Tagline reads "Letters that live only in your heart."
- Moon icon (🌙) top-right
- Click 🌙 → page switches to deep indigo (Midnight Journal), icon becomes ☀️
- Click ☀️ → back to Soft Paper
- Refresh — theme persists (no flash)

- [ ] **Step 4: Commit**

```bash
git add components/LetterBox.tsx
git commit -m "feat: refactor LetterBox with dual-theme CSS variables and ThemeToggle"
```

---

### Task 5: Refactor `components/Compose.tsx`

**Files:**
- Modify: `components/Compose.tsx`

- [ ] **Step 1: Replace the file contents**

```tsx
"use client";

import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

interface Props {
  onSave: (recipient: string, content: string, reflection: string) => void;
  onBack: () => void;
}

export default function Compose({ onSave, onBack }: Props) {
  const [recipient, setRecipient] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!content.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          letter: content,
          recipient: recipient.trim() || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to reflect");
      const data = await res.json();
      onSave(recipient.trim() || "Someone", content.trim(), data.reflection);
    } catch {
      setError("Something went wrong. Your letter is safe — try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-[var(--color-bg)] flex flex-col items-center px-4 py-16">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-xl">
        <button
          onClick={onBack}
          className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-sm mb-8 transition-colors"
        >
          ← Back
        </button>

        <h2
          className="text-3xl mb-2 text-[var(--color-text-primary)]"
          style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "normal" }}
        >
          Write your letter
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">
          Say what you could never say. This never leaves your device.
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest mb-2 block">
              To (optional)
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="A name, a relationship, or leave blank..."
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-border-hover)] text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest mb-2 block">
              Your letter
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing..."
              rows={12}
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-border-hover)] resize-none leading-loose"
              style={{ fontFamily: "Georgia, serif" }}
            />
          </div>

          {error && (
            <p className="text-[var(--color-error)] text-sm">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={!content.trim() || loading}
            className="w-full bg-[var(--color-cta-bg)] text-[var(--color-cta-text)] disabled:opacity-40 disabled:cursor-not-allowed py-4 rounded-2xl transition-colors"
            style={{ fontFamily: "Georgia, serif" }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Reading your letter...
              </span>
            ) : (
              "Seal & Reflect →"
            )}
          </button>

          <p className="text-center text-xs text-[var(--color-text-muted)]">
            After sealing, you&apos;ll see a reflection. Your letter is stored locally — only you can see it.
          </p>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Verify in browser**

Click "Write a letter". Verify:
- Compose view has correct theme colors (paper: cream bg, parchment inputs; journal: deep indigo bg, dark inputs)
- ThemeToggle is present top-right
- Toggle works on the compose view too (theme persists across views)
- Error text color matches theme (amber in paper, soft red in journal)

- [ ] **Step 4: Commit**

```bash
git add components/Compose.tsx
git commit -m "feat: refactor Compose with dual-theme CSS variables and ThemeToggle"
```

---

### Task 6: Refactor `components/LetterView.tsx`

**Files:**
- Modify: `components/LetterView.tsx`

- [ ] **Step 1: Replace the file contents**

```tsx
"use client";

import { useState } from "react";
import { Letter } from "@/lib/letters";
import ThemeToggle from "@/components/ThemeToggle";

interface Props {
  letter: Letter;
  onBack: () => void;
  onDelete: () => void;
}

export default function LetterView({ letter, onBack, onDelete }: Props) {
  const [tab, setTab] = useState<"letter" | "reflection">("letter");

  function handleDelete() {
    if (confirm("Delete this letter permanently?")) {
      onDelete();
    }
  }

  return (
    <main className="relative min-h-screen bg-[var(--color-bg)] flex flex-col items-center px-4 py-16">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-xl">
        {/* Nav */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={onBack}
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-sm transition-colors"
          >
            ← All Letters
          </button>
          <button
            onClick={handleDelete}
            className="text-[var(--color-text-muted)] hover:text-[var(--color-error)] text-xs transition-colors"
          >
            Delete
          </button>
        </div>

        {/* Header */}
        <div className="mb-6">
          <p className="text-xs text-[var(--color-accent)] uppercase tracking-wider mb-1">
            To: {letter.recipient}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {new Date(letter.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[var(--color-tab-bg)] rounded-xl p-1 mb-6">
          <button
            onClick={() => setTab("letter")}
            className={`flex-1 py-2.5 rounded-lg text-sm transition-colors ${
              tab === "letter"
                ? "bg-[var(--color-tab-active)] text-[var(--color-text-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            }`}
          >
            The Letter
          </button>
          <button
            onClick={() => setTab("reflection")}
            className={`flex-1 py-2.5 rounded-lg text-sm transition-colors ${
              tab === "reflection"
                ? "bg-[var(--color-tab-active)] text-[var(--color-text-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            }`}
          >
            Reflection ✦
          </button>
        </div>

        {/* Content */}
        {tab === "letter" ? (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
            <p
              className="text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap text-sm"
              style={{ fontFamily: "Georgia, serif" }}
            >
              {letter.content}
            </p>
          </div>
        ) : (
          <div className="bg-[var(--color-reflection-bg)] border border-[var(--color-border)] rounded-2xl p-6">
            <p className="text-xs text-[var(--color-accent)] uppercase tracking-widest mb-4">
              What your letter is really saying
            </p>
            <p
              className="text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap text-sm"
              style={{ fontFamily: "Georgia, serif" }}
            >
              {letter.reflection}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Verify in browser**

Open a saved letter. Verify:
- Letter view has correct theme colors
- Tabs switch correctly between "The Letter" and "Reflection ✦"
- Active tab gets `--color-tab-active` background
- Reflection block uses `--color-reflection-bg`
- ThemeToggle present top-right, works
- Delete button hover turns error-red

- [ ] **Step 4: Commit**

```bash
git add components/LetterView.tsx
git commit -m "feat: refactor LetterView with dual-theme CSS variables and ThemeToggle"
```

---

### Task 7: Final verification and push to GitHub

**Files:** none

- [ ] **Step 1: Full TypeScript check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 2: End-to-end browser check**

Walk through the full user flow in both themes:
1. Load app → Soft Paper (cream bg, 🌙 icon)
2. Click 🌙 → Midnight Journal (deep indigo, ☀️ icon)
3. Refresh → stays on Midnight Journal (no flash)
4. Click "Write a letter" → Compose in Journal theme
5. Write a letter, seal it → LetterView in Journal theme, both tabs work
6. Click ☀️ → switches to Soft Paper
7. Go back to inbox → Soft Paper persists

- [ ] **Step 3: Check git log looks clean**

Run: `git log --oneline -6`
Expected output (approximately):
```
<hash> feat: refactor LetterView with dual-theme CSS variables and ThemeToggle
<hash> feat: refactor Compose with dual-theme CSS variables and ThemeToggle
<hash> feat: refactor LetterBox with dual-theme CSS variables and ThemeToggle
<hash> feat: add ThemeToggle component with localStorage persistence
<hash> feat: add data-theme default and flash-prevention inline script to layout
<hash> style: replace globals.css with dual-theme CSS variable system
```

- [ ] **Step 4: Push to GitHub**

Run: `git push`
Expected: push succeeds, branch is up to date
