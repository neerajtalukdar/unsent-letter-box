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
