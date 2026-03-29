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
