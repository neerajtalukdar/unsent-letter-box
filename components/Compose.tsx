"use client";

import { useState } from "react";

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
        body: JSON.stringify({ letter: content, recipient: recipient.trim() || undefined }),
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
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-xl">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-300 text-sm mb-8 transition-colors">
          ← Back
        </button>

        <h2 className="text-3xl font-bold mb-2">Write your letter</h2>
        <p className="text-slate-400 text-sm mb-8">
          Say what you could never say. This never leaves your device.
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
              To (optional)
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="A name, a relationship, or leave blank..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
              Your letter
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing..."
              rows={12}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 resize-none leading-relaxed"
              style={{ fontFamily: "Georgia, serif" }}
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={!content.trim() || loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-2xl transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Reading your letter...
              </span>
            ) : (
              "Seal & Reflect →"
            )}
          </button>

          <p className="text-center text-xs text-slate-600">
            After sealing, you&apos;ll see a reflection. Your letter is stored locally — only you can see it.
          </p>
        </div>
      </div>
    </main>
  );
}
