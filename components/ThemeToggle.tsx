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
