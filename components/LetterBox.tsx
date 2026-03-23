"use client";

import { useState, useEffect } from "react";
import { Letter, getLetters, saveLetter, deleteLetter } from "@/lib/letters";
import Compose from "@/components/Compose";
import LetterView from "@/components/LetterView";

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
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            The Unsent Letter Box <span className="text-violet-400">💌</span>
          </h1>
          <p className="text-slate-400">
            Letters written. Never sent. Just yours.
          </p>
        </div>

        {/* Write button */}
        <button
          onClick={() => setView("compose")}
          className="w-full bg-violet-600 hover:bg-violet-500 text-white font-semibold py-4 rounded-2xl transition-colors mb-8 text-lg"
        >
          Write a letter
        </button>

        {/* Letters */}
        {letters.length === 0 ? (
          <div className="text-center text-slate-500 py-16">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-lg">Your letter box is empty.</p>
            <p className="text-sm mt-2">The things you never said live here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">
              {letters.length} {letters.length === 1 ? "letter" : "letters"} saved
            </p>
            {letters.map((letter) => (
              <button
                key={letter.id}
                onClick={() => { setSelected(letter); setView("read"); }}
                className="w-full bg-slate-900 border border-slate-800 hover:border-violet-700 rounded-2xl p-5 text-left transition-all group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-violet-400 font-medium mb-1">
                      To: {letter.recipient || "Someone"}
                    </p>
                    <p className="text-slate-300 text-sm line-clamp-2 leading-relaxed">
                      {letter.content}
                    </p>
                  </div>
                  <span className="text-slate-600 group-hover:text-slate-400 ml-3 flex-shrink-0">→</span>
                </div>
                <p className="text-xs text-slate-600 mt-3">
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
