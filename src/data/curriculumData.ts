import { Book, Chapter, Topic, DomainInfo } from '../types';
import { englishCheckpointBook } from './books/englishCheckpoint';
import { englishNelsonBook } from './books/englishNelson';
import { cambridgeMathBook } from './books/cambridgeMath';
import { cambridgeScienceBook } from './books/cambridgeScience';
import { searchEnglishModules } from './english';

export const CURRICULUM_DOMAINS: DomainInfo[] = [
  {
    id: 'CAMBRIDGE_STAGE_7',
    name: 'Cambridge Lower Secondary',
    badge: 'Stage 7',
    subtitle: 'Prescribed Textbooks Edition',
    description: 'Official Cambridge checkpoint syllabus covering Reynolds, Nelson, Duncombe, and Riley.',
  },
  {
    id: 'IGCSE_CORE',
    name: 'International GCSE (IGCSE)',
    badge: 'Core Bridge',
    subtitle: 'Secondary Stage Foundation',
    description: 'Bridge curriculum preparing Stage 7 students for IGCSE Mathematics, Combined Science, and First Language English.',
  },
  {
    id: 'NATIONAL_GRADE_7',
    name: 'National Curriculum Standard',
    badge: 'Grade 7',
    subtitle: 'Key Stage 3 Standard',
    description: 'Standard aligned UK/International Key Stage 3 secondary learning objectives with differentiated exercises.',
  },
];

export const curriculumBooks: Book[] = [
  cambridgeMathBook,
  cambridgeScienceBook,
  englishCheckpointBook,
  englishNelsonBook,
];

export function getBookById(bookId: string): Book | undefined {
  return curriculumBooks.find((b) => b.id === bookId);
}

export function getChapterById(chapterId: string): { chapter: Chapter; book: Book } | undefined {
  for (const book of curriculumBooks) {
    const chapter = book.chapters.find((c) => c.id === chapterId);
    if (chapter) {
      return { chapter, book };
    }
  }
  return undefined;
}

export function getTopicById(topicId: string): { topic: Topic; chapter: Chapter; book: Book } | undefined {
  for (const book of curriculumBooks) {
    for (const chapter of book.chapters) {
      const topic = chapter.topics.find((t) => t.id === topicId);
      if (topic) {
        return { topic, chapter, book };
      }
    }
  }
  return undefined;
}

export interface SearchResult {
  type: 'TOPIC' | 'CHAPTER' | 'BOOK' | 'ENGLISH_MODULE';
  title: string;
  subtitle: string;
  bookTitle: string;
  subject: string;
  id: string;
  topicId?: string;
  chapterId?: string;
  bookId?: string;
}

export function searchCurriculum(query: string): SearchResult[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];

  const results: SearchResult[] = searchEnglishModules(clean).map((module) => ({
    type: 'ENGLISH_MODULE',
    title: module.title,
    subtitle: module.description,
    bookTitle: 'English Study',
    subject: 'ENGLISH',
    id: module.id,
  }));

  for (const book of curriculumBooks) {
    if (
      book.title.toLowerCase().includes(clean) ||
      book.subject.toLowerCase().includes(clean) ||
      book.authors.some((a) => a.toLowerCase().includes(clean))
    ) {
      results.push({
        type: 'BOOK',
        title: book.title,
        subtitle: `${book.authors.join(', ')} • ${book.edition}`,
        bookTitle: book.title,
        subject: book.subject,
        id: book.id,
        bookId: book.id,
      });
    }

    for (const chapter of book.chapters) {
      if (chapter.title.toLowerCase().includes(clean) || chapter.description.toLowerCase().includes(clean)) {
        results.push({
          type: 'CHAPTER',
          title: `Chapter ${chapter.chapterNumber}: ${chapter.title}`,
          subtitle: chapter.description,
          bookTitle: book.title,
          subject: book.subject,
          id: chapter.id,
          chapterId: chapter.id,
          bookId: book.id,
        });
      }

      for (const topic of chapter.topics) {
        if (
          topic.title.toLowerCase().includes(clean) ||
          topic.lessonMarkdown.toLowerCase().includes(clean) ||
          topic.questions.some((q) => q.questionText.toLowerCase().includes(clean))
        ) {
          results.push({
            type: 'TOPIC',
            title: `${topic.topicNumber} ${topic.title}`,
            subtitle: `In ${chapter.title}`,
            bookTitle: book.title,
            subject: book.subject,
            id: topic.id,
            topicId: topic.id,
            chapterId: chapter.id,
            bookId: book.id,
          });
        }
      }
    }
  }

  return results.slice(0, 10);
}
