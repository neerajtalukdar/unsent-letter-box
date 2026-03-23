export interface Letter {
  id: string;
  recipient: string;
  content: string;
  reflection: string;
  createdAt: string;
}

const STORAGE_KEY = "unsent_letters";

export function getLetters(): Letter[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLetter(letter: Omit<Letter, "id">): Letter {
  const letters = getLetters();
  const newLetter: Letter = {
    ...letter,
    id: crypto.randomUUID(),
  };
  letters.unshift(newLetter); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
  return newLetter;
}

export function deleteLetter(id: string): void {
  const letters = getLetters().filter((l) => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
}
