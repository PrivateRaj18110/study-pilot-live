import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, FilePenLine, ListChecks, TextCursorInput } from 'lucide-react';
import { englishCategories, englishModules, getEnglishModule } from '../../data/english';
import type { EnglishCategory, EnglishModule } from '../../data/english/types';
import { englishProgressKey, readEnglishProgress, saveEnglishProgress } from '../../services/englishProgress';
import type { EnglishProgress, ModuleProgress } from '../../services/englishProgress';
import { dailyReportService } from '../../services/dailyReportService';
import { MathMarkdown } from '../MathMarkdown';
import { panelClass, PassagePractice, QuickChecks, WritingPractice, WrittenQuestions } from './EnglishPractice';

const categoryStyle = {
  Grammar: { Icon: TextCursorInput, accent: 'bg-indigo-50 text-indigo-800' },
  Reading: { Icon: BookOpen, accent: 'bg-emerald-50 text-emerald-800' },
  Writing: { Icon: FilePenLine, accent: 'bg-amber-50 text-amber-900' },
};

const overviewButton = 'inline-flex items-center gap-2 rounded-xl bg-[#24365b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#304975]';
const backButton = 'inline-flex items-center gap-2 rounded text-sm font-semibold text-slate-700 hover:text-indigo-900';

interface EnglishStudyProps {
  profileId: string;
  moduleId: string | null;
  onSelectModule: (id: string) => void;
  onOverview: () => void;
  onBack: () => void;
}

function EnglishOverview({ progress, headingId, onSelectModule, onBack }: Pick<EnglishStudyProps, 'onSelectModule' | 'onBack'> & { progress: EnglishProgress; headingId: string }) {
  const completed = englishModules.filter((module) => progress.modules[module.id]?.lessonComplete).length;
  const resume = getEnglishModule(progress.lastModule ?? '');

  function renderCategory(category: EnglishCategory) {
    const { Icon, accent } = categoryStyle[category];
    return (
      <section aria-label={category} className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><Icon className="h-5 w-5 text-slate-600" aria-hidden="true" /> {category}</h2>
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {englishModules.filter((module) => module.category === category).map((module) => (
            <button key={module.id} onClick={() => onSelectModule(module.id)} className="group flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-slate-50 focus-visible:relative focus-visible:z-10 sm:gap-4 sm:px-5">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${accent}`}>
                {progress.modules[module.id]?.lessonComplete
                  ? <CheckCircle2 className="h-5 w-5" aria-label="Lesson complete" />
                  : <Icon className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900 sm:text-base">{module.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-600">{module.description}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-indigo-800" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      <button onClick={onBack} className={backButton}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Dashboard</button>
      <section className="grid items-center gap-7 rounded-3xl border border-[#e2d9c7] bg-[#fbf5e8] p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_19rem] lg:p-10">
        <div>
          <h1 id={headingId} tabIndex={-1} className="font-serif text-4xl font-bold leading-[1.06] tracking-tight text-[#182944] focus:outline-none sm:text-6xl">English Study</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-700 sm:text-lg">Work through eight lessons in grammar, reading and writing. Practise with exam-style questions, model answers and marking guides.</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button onClick={() => onSelectModule(resume?.id ?? englishModules[0].id)} className={overviewButton}>
              {resume ? 'Resume lesson' : 'Start first lesson'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {resume && <span className="text-sm font-medium text-slate-600">{resume.title}</span>}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e0d6c1] bg-white/75 p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-bold text-slate-800">Lessons completed</p>
            <span className="font-serif text-2xl font-bold tabular-nums text-[#24365b]">{completed}/{englishModules.length}</span>
          </div>
          <progress className="block h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-[#304975] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#304975]" aria-label="Lessons completed" value={completed} max={englishModules.length} />
        </div>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {renderCategory('Grammar')}
        <div className="space-y-6">
          {renderCategory('Reading')}
          {renderCategory('Writing')}
        </div>
      </div>
    </>
  );
}

type LessonSection = 'lesson' | 'checks' | 'practice';

function LessonWorkspace({ module, progress, headingId, onUpdate, onOverview, onSelectModule }: Pick<EnglishStudyProps, 'onOverview' | 'onSelectModule'> & {
  module: EnglishModule;
  progress: ModuleProgress;
  headingId: string;
  onUpdate: (update: (current: ModuleProgress) => ModuleProgress) => void;
}) {
  const [section, setSection] = useState<LessonSection>('lesson');
  const { Icon, accent } = categoryStyle[module.category];
  const practiceLabel = module.passages ? 'Passages' : module.assignments ? 'Writing tasks' : 'Sentence practice';
  const hasPractice = Boolean(module.passages?.length || module.assignments?.length || module.practice?.length);
  const sections = [
    { id: 'lesson', label: 'Lesson', icon: BookOpen },
    { id: 'checks', label: 'Quick check', icon: ListChecks },
    ...(hasPractice ? [{ id: 'practice' as const, label: practiceLabel, icon: FilePenLine }] : []),
  ] as const;

  const findCheckById = (checkId: string) => {
    const direct = module.checks.find((c) => c.id === checkId);
    if (direct) return direct;
    if (module.passages) {
      for (const p of module.passages) {
        const found = p.checks?.find((c) => c.id === checkId);
        if (found) return found;
      }
    }
    return undefined;
  };

  const actions = {
    progress,
    onCheck: (id: string, answer: number | undefined) => {
      if (answer !== undefined) {
        const check = findCheckById(id);
        const isRight = check ? answer === check.answer : false;
        dailyReportService.recordQuestionSolved({
          subject: 'ENGLISH',
          correct: isRight,
          topicTitle: module.title,
        });
      }
      onUpdate((current) => ({ ...current, answers: { ...current.answers, [id]: answer } }));
    },
    onResponse: (id: string, response: string) =>
      onUpdate((current) => ({ ...current, responses: { ...current.responses, [id]: response } })),
    onMark: (id: string, mark: number | undefined) => {
      if (mark !== undefined && progress.marks?.[id] === undefined) {
        dailyReportService.recordQuestionSolved({
          subject: 'ENGLISH',
          correct: mark > 0,
          topicTitle: module.title,
        });
        dailyReportService.recordCompletedActivity({
          subject: 'ENGLISH',
          type: 'ENGLISH_WRITTEN',
          title: `${module.title} (Written Response)`,
          questionsSolved: 1,
          questionsCorrect: mark > 0 ? 1 : 0,
          scoreLabel: `Self-marked ${mark} mark${mark === 1 ? '' : 's'}`,
          addToQuestionTotals: false,
        });
      }
      onUpdate((current) => ({ ...current, marks: { ...current.marks, [id]: mark } }));
    },
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onOverview} className={backButton}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All English lessons</button>
        <label className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-600 lg:hidden">
          Jump to
          <select className="max-w-[15rem] min-w-0 rounded-lg border border-slate-300 bg-white p-1.5 text-sm text-slate-900" value={module.id} onChange={(event) => onSelectModule(event.target.value)}>
            {englishCategories.map((category) => (
              <optgroup key={category} label={category}>
                {englishModules.filter((item) => item.category === category).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="English lessons" className="hidden rounded-2xl border border-slate-200 bg-white p-2 lg:sticky lg:top-24 lg:block xl:top-20">
          {englishCategories.map((category) => (
            <div key={category} className="py-2">
              <p className="mb-1 px-2.5 text-xs font-bold text-slate-600">{category}</p>
              {englishModules.filter((item) => item.category === category).map((item) => (
                <button key={item.id} onClick={() => onSelectModule(item.id)} aria-current={item.id === module.id ? 'page' : undefined} className={`w-full rounded-lg px-2.5 py-2 text-left text-sm leading-snug ${item.id === module.id ? 'bg-indigo-50 font-bold text-indigo-950' : 'font-medium text-slate-700 hover:bg-slate-50'}`}>
                  {item.title}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="min-w-0 space-y-5">
          <header className="rounded-2xl border border-[#e2d9c7] bg-[#fbf5e8] px-5 py-6 sm:p-7">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <Icon className={`h-7 w-7 rounded-lg p-1 ${accent}`} aria-hidden="true" /> {module.category}
            </p>
            <h1 id={headingId} tabIndex={-1} className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#182944] focus:outline-none sm:text-4xl">{module.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">{module.description}</p>
          </header>
          <nav className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1.5" aria-label="Lesson activities">
            {sections.map(({ id, label, icon: SectionIcon }) => (
              <button key={id} onClick={() => setSection(id)} aria-current={section === id ? 'true' : undefined} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold sm:px-3 sm:text-sm ${section === id ? 'bg-[#24365b] text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
                <SectionIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{label}
              </button>
            ))}
          </nav>
          {section === 'lesson' && (
            <article className={panelClass}>
              <MathMarkdown content={module.lesson} className="max-w-3xl [&_h2:first-child]:mt-0" />
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                <button
                  aria-pressed={Boolean(progress.lessonComplete)}
                  onClick={() => {
                    const willComplete = !progress.lessonComplete;
                    if (willComplete) {
                      dailyReportService.recordCompletedActivity({
                        subject: 'ENGLISH',
                        type: 'LESSON',
                        title: module.title,
                        questionsSolved: 0,
                        markLessonCompleted: true,
                      });
                    }
                    onUpdate((current) => ({ ...current, lessonComplete: willComplete }));
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {progress.lessonComplete ? 'Lesson completed' : 'Mark lesson complete'}
                </button>
                <button onClick={() => {
                  setSection('checks');
                  window.scrollTo({ top: 0 });
                }} className={overviewButton}>Try the quick check <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            </article>
          )}
          {section === 'checks' && <QuickChecks checks={module.checks} {...actions} />}
          {section === 'practice' && module.practice && <WrittenQuestions questions={module.practice} {...actions} />}
          {section === 'practice' && module.passages && <PassagePractice passages={module.passages} {...actions} />}
          {section === 'practice' && module.assignments && <WritingPractice assignments={module.assignments} {...actions} />}
        </div>
      </div>
    </>
  );
}

export function EnglishStudy({ profileId, moduleId, onSelectModule, onOverview, onBack }: EnglishStudyProps) {
  const key = englishProgressKey(profileId);
  const headingId = useId();
  const [progress, setProgress] = useState(() => readEnglishProgress(key));
  const unsavedProgress = useRef<EnglishProgress | null>(null);
  const module = getEnglishModule(moduleId ?? '');

  const storeProgress = useCallback((updated: EnglishProgress) => {
    unsavedProgress.current = saveEnglishProgress(key, updated) ? null : updated;
    setProgress(updated);
  }, [key]);

  useEffect(() => {
    function syncProgress(event: StorageEvent) {
      if (event.key === key && !unsavedProgress.current) setProgress(readEnglishProgress(key));
    }
    window.addEventListener('storage', syncProgress);
    return () => window.removeEventListener('storage', syncProgress);
  }, [key]);

  useEffect(() => {
    document.getElementById(headingId)?.focus({ preventScroll: true });
    if (!module) return;
    dailyReportService.recordTopicVisited('ENGLISH', module.title);
    const latest = unsavedProgress.current ?? readEnglishProgress(key);
    if (latest.lastModule !== module.id) storeProgress({ ...latest, lastModule: module.id });
  }, [headingId, key, module, storeProgress]);

  function updateModule(update: (current: ModuleProgress) => ModuleProgress) {
    if (!module) return;
    const latest = unsavedProgress.current ?? readEnglishProgress(key);
    storeProgress({
      ...latest,
      lastModule: module.id,
      modules: { ...latest.modules, [module.id]: update(latest.modules[module.id] ?? {}) },
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {unsavedProgress.current && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">This browser could not save your work. Stay in English Study to keep your current drafts.</p>}
      {module ? (
        <LessonWorkspace key={module.id} module={module} headingId={headingId} progress={progress.modules[module.id] ?? {}} onUpdate={updateModule} onOverview={onOverview} onSelectModule={onSelectModule} />
      ) : (
        <EnglishOverview progress={progress} headingId={headingId} onSelectModule={onSelectModule} onBack={onBack} />
      )}
    </div>
  );
}
