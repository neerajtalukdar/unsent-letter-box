"use client";

import { useState } from "react";
import { Letter } from "@/lib/letters";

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
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-xl">
        {/* Nav */}
        <div className="flex justify-between items-center mb-8">
          <button onClick={onBack} className="text-slate-500 hover:text-slate-300 text-sm transition-colors">
            ← All Letters
          </button>
          <button onClick={handleDelete} className="text-slate-600 hover:text-red-400 text-xs transition-colors">
            Delete
          </button>
        </div>

        {/* Header */}
        <div className="mb-6">
          <p className="text-violet-400 text-sm font-medium mb-1">To: {letter.recipient}</p>
          <p className="text-xs text-slate-600">
            {new Date(letter.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 mb-6">
          <button
            onClick={() => setTab("letter")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              tab === "letter"
                ? "bg-slate-800 text-white"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            The Letter
          </button>
          <button
            onClick={() => setTab("reflection")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              tab === "reflection"
                ? "bg-violet-900/50 text-violet-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Reflection ✦
          </button>
        </div>

        {/* Content */}
        {tab === "letter" ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <p
              className="text-slate-300 leading-relaxed whitespace-pre-wrap text-sm"
              style={{ fontFamily: "Georgia, serif" }}
            >
              {letter.content}
            </p>
          </div>
        ) : (
          <div className="bg-violet-950/40 border border-violet-900/50 rounded-2xl p-6">
            <p className="text-xs text-violet-400 uppercase tracking-widest mb-4 font-medium">
              What your letter is really saying
            </p>
            <p
              className="text-slate-300 leading-relaxed whitespace-pre-wrap text-sm"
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
