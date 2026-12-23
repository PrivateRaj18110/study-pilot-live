import { grammarModules } from './grammar';
import { writingModules } from './writing';
import { comprehensionModule } from './comprehension';
import type { EnglishCategory } from './types';

export const englishCategories: EnglishCategory[] = ['Grammar', 'Reading', 'Writing'];
export const englishModules = [...grammarModules, comprehensionModule, ...writingModules];

export function getEnglishModule(id: string) {
  return englishModules.find((module) => module.id === id);
}

export function searchEnglishModules(query: string) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length === 0) return [];

  return englishModules.filter(({ title, description, category, keywords }) => {
    const text = ['English Study', title, description, category, ...keywords].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
