import React, { useState, useEffect, useRef } from 'react';
import { Search, BookOpen, Layers, HelpCircle, X, ChevronRight, FilePenLine } from 'lucide-react';
import { searchCurriculum, SearchResult } from '../data/curriculumData';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTopic: (topicId: string) => void;
  onSelectBook: (bookId: string) => void;
  onSelectEnglishModule: (id: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectTopic,
  onSelectBook,
  onSelectEnglishModule,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusBeforeSearch = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      focusBeforeSearch.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
    setResults([]);
  }, [isOpen]);

  useEffect(() => {
    const res = searchCurriculum(query);
    setResults(res);
  }, [query]);

  if (!isOpen) return null;

  function dismissSearch() {
    onClose();
    focusBeforeSearch.current?.focus();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        role="dialog"
        aria-label="Search curriculum"
        aria-modal="true"
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            dismissSearch();
          }
          if (event.key !== 'Tab') return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>('input, button');
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search topics, textbooks and English lessons"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, textbooks and English lessons"
            className="w-full bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none text-base"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={dismissSearch}
            className="text-xs font-semibold px-2 py-1 bg-slate-200 text-slate-600 rounded hover:bg-slate-300"
          >
            ESC
          </button>
        </div>

        {/* Results container */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {query.trim() === '' ? (
            <div className="py-10 text-center text-slate-500">
              <p className="text-sm">Type any concept, equation, or keyword to explore Cambridge Stage 7.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                {['Prime Factorisation', 'Plant vs Animal Cells', 'Complex Sentences', 'Writer’s Effects', 'Gas Pressure'].map(
                  (term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <p className="text-base font-medium">No results found for "{query}"</p>
              <p className="text-xs text-slate-400 mt-1">Try searching for terms like "HCF", "cells", "metaphor", or "pronouns".</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((r) => (
                <button
                  key={`${r.type}-${r.id}`}
                  onClick={() => {
                    if (r.type === 'ENGLISH_MODULE') {
                      onSelectEnglishModule(r.id);
                    } else if (r.topicId) {
                      onSelectTopic(r.topicId);
                    } else if (r.bookId) {
                      onSelectBook(r.bookId);
                    }
                    onClose();
                  }}
                  className="w-full text-left p-3 rounded-xl hover:bg-blue-50/70 border border-transparent hover:border-blue-200 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-blue-100 text-slate-600 group-hover:text-blue-600 shrink-0 mt-0.5">
                      {r.type === 'BOOK' && <BookOpen className="w-4 h-4" />}
                      {r.type === 'CHAPTER' && <Layers className="w-4 h-4" />}
                      {r.type === 'TOPIC' && <HelpCircle className="w-4 h-4" />}
                      {r.type === 'ENGLISH_MODULE' && <FilePenLine className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                          {r.subject}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500 truncate max-w-[200px]">{r.bookTitle}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                        {r.title}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1">{r.subtitle}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
