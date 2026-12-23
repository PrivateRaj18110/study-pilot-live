export interface ModuleProgress {
  lessonComplete?: boolean;
  answers?: Partial<Record<string, number>>;
  responses?: Partial<Record<string, string>>;
  marks?: Partial<Record<string, number>>;
}

export interface EnglishProgress {
  lastModule?: string;
  modules: Record<string, ModuleProgress>;
}

export function englishProgressKey(profileId: string) {
  return `c7_english_workbook_v1_${profileId}`;
}

export function readEnglishProgress(key: string): EnglishProgress {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as EnglishProgress | null;
    if (saved?.modules && typeof saved.modules === 'object') return saved;
  } catch {
    // A fresh workbook is available if local storage cannot be read.
  }
  return { modules: {} };
}

export function saveEnglishProgress(key: string, progress: EnglishProgress) {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

