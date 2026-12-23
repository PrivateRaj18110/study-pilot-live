export type EnglishCategory = 'Grammar' | 'Reading' | 'Writing';

export interface EnglishCheck {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface WrittenQuestion {
  id: string;
  prompt: string;
  marks: number;
  answer: string;
  explanation: string;
}

export interface EnglishPassage {
  id: string;
  title: string;
  genre: string;
  level: string;
  paragraphs: string[];
  questions: (WrittenQuestion & { skill: string })[];
  checks?: EnglishCheck[];
}

export interface EnglishAssignment {
  id: string;
  title: string;
  prompt: string;
  source?: string;
  minWords?: number;
  maxWords: number;
  model: string;
  rubric: { label: string; marks: number; guidance: string }[];
}

export interface EnglishModule {
  id: string;
  title: string;
  category: EnglishCategory;
  description: string;
  keywords: string[];
  lesson: string;
  checks: EnglishCheck[];
  practice?: WrittenQuestion[];
  passages?: EnglishPassage[];
  assignments?: EnglishAssignment[];
}
