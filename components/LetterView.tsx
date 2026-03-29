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
