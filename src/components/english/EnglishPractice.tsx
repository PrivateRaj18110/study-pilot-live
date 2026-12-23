import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, BookOpen, CheckCircle2, ChevronDown, CircleX, FilePenLine } from 'lucide-react';
import type { EnglishAssignment, EnglishCheck, EnglishPassage, WrittenQuestion } from '../../data/english/types';
import type { ModuleProgress } from '../../services/englishProgress';
import { MathMarkdown } from '../MathMarkdown';

export const panelClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7';
const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#24365b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#304975] disabled:cursor-not-allowed disabled:opacity-50';
const textAreaClass = 'w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100';

interface PracticeActions {
  progress: ModuleProgress;
  onCheck: (id: string, answer: number | undefined) => void;
  onResponse: (id: string, response: string) => void;
  onMark: (id: string, mark: number | undefined) => void;
}

function QuickCheck({ check, savedAnswer, onCheck }: {
  check: EnglishCheck;
  savedAnswer: number | undefined;
  onCheck: PracticeActions['onCheck'];
}) {
  const id = useId();
  const [selection, setSelection] = useState<number>();
  const firstOption = useRef<HTMLInputElement>(null);
  const retrying = useRef(false);
  const submitted = savedAnswer !== undefined;
  const correct = savedAnswer === check.answer;

  useEffect(() => {
    if (submitted || !retrying.current) return;
    retrying.current = false;
    firstOption.current?.focus();
  }, [submitted]);

  return (
    <div className={panelClass}>
      <fieldset className="min-w-0">
        <legend className="mb-4 text-base font-bold leading-relaxed text-slate-900">{check.prompt}</legend>
        <div className="space-y-2">
          {check.options.map((option, index) => {
            const isCorrect = submitted && index === check.answer;
            const isWrong = submitted && index === savedAnswer && !correct;
            const active = index === (submitted ? savedAnswer : selection);
            const style = isCorrect ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
              : isWrong ? 'border-rose-300 bg-rose-50 text-rose-950'
              : active ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white';

            return (
              <label key={option} className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${style} ${submitted ? '' : 'cursor-pointer hover:border-indigo-400'}`}>
                <input
                  ref={index === 0 ? firstOption : undefined}
                  type="radio"
                  name={id}
                  className="mt-1 h-4 w-4 shrink-0 accent-indigo-700"
                  checked={active}
                  disabled={submitted}
                  onChange={() => setSelection(index)}
                />
                <span className="flex-1">{option}</span>
                {isCorrect && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-label="Correct option" />}
                {isWrong && <CircleX className="mt-0.5 h-4 w-4 shrink-0" aria-label="Incorrect selection" />}
              </label>
            );
          })}
        </div>
      </fieldset>
      {submitted && (
        <div className="mt-4 border-t border-slate-200 pt-4 text-sm leading-relaxed">
          <p role="status"><strong>{correct ? 'Correct. ' : 'Incorrect. '}</strong>{check.explanation}</p>
        </div>
      )}
      <button className={`${primaryButton} mt-4`} disabled={!submitted && selection === undefined} onClick={() => {
        if (submitted) {
          retrying.current = true;
          setSelection(undefined);
          onCheck(check.id, undefined);
        } else {
          onCheck(check.id, selection);
        }
      }}>
        {submitted ? 'Try again' : 'Check answer'}
      </button>
    </div>
  );
}

export function QuickChecks({ checks, progress, onCheck }: Pick<PracticeActions, 'progress' | 'onCheck'> & { checks: EnglishCheck[] }) {
  const checked = checks.filter((check) => progress.answers?.[check.id] !== undefined).length;
  const correct = checks.filter((check) => progress.answers?.[check.id] === check.answer).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-700">
        <p>{checked} of {checks.length} checked</p>
        {checked > 0 && <p className="text-emerald-800">{correct} correct</p>}
      </div>
      {checks.map((check) => (
        <QuickCheck key={check.id} check={check} savedAnswer={progress.answers?.[check.id]} onCheck={onCheck} />
      ))}
    </div>
  );
}

function MarkSelect({ label, total, value, onChange }: {
  label: string;
  total: number;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <select
      aria-label={label}
      className="max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900"
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value === '' ? undefined : Number(event.target.value))}
    >
      <option value="">Award marks</option>
      {Array.from({ length: total + 1 }, (_, mark) => <option key={mark} value={mark}>{mark} / {total}</option>)}
    </select>
  );
}

function ModelDetails({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-xl border border-indigo-100 bg-indigo-50/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-bold text-indigo-950 marker:content-none [&::-webkit-details-marker]:hidden">
        {title}<ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed text-slate-800">{children}</div>
    </details>
  );
}

export function WrittenQuestions({ questions, progress, onResponse, onMark, onShowPassage }: Pick<PracticeActions, 'progress' | 'onResponse' | 'onMark'> & {
  questions: (WrittenQuestion & { skill?: string })[];
  onShowPassage?: (responseId: string) => void;
}) {
  const id = useId();
  const total = questions.reduce((sum, question) => sum + question.marks, 0);
  const marked = questions.filter((question) => progress.marks?.[question.id] !== undefined).length;
  const score = questions.reduce((sum, question) => sum + (progress.marks?.[question.id] ?? 0), 0);

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-700">
        <p>{questions.length} written questions · {total} marks</p>
        {marked > 0 && <p className="text-indigo-800">Self-marked {score}/{total} · {marked}/{questions.length} marked</p>}
      </div>
      {questions.map((question, index) => {
        const responseId = `${id}-${question.id}`;
        return (
          <div key={question.id} className={`${panelClass} space-y-4`}>
            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-600">Question {index + 1}{question.skill && ` · ${question.skill}`} · {question.marks} {question.marks === 1 ? 'mark' : 'marks'}</p>
              <label htmlFor={responseId} className="block text-sm font-semibold leading-relaxed text-slate-900">{question.prompt}</label>
            </div>
            <textarea
              id={responseId}
              rows={3}
              className={`${textAreaClass} scroll-mt-24`}
              placeholder="Write your answer"
              value={progress.responses?.[question.id] ?? ''}
              onChange={(event) => onResponse(question.id, event.target.value)}
            />
            {onShowPassage && <button onClick={() => onShowPassage(responseId)} className="flex items-center gap-1.5 text-sm font-bold text-indigo-800 hover:underline xl:hidden"><ArrowUp className="h-4 w-4" aria-hidden="true" /> Back to passage</button>}
            <ModelDetails title="Show model answer and marking guide">
              <p className="whitespace-pre-line font-semibold">{question.answer}</p>
              <p className="whitespace-pre-line">{question.explanation}</p>
              <MarkSelect label={`Marks awarded for question ${index + 1}`} total={question.marks} value={progress.marks?.[question.id]} onChange={(mark) => onMark(question.id, mark)} />
            </ModelDetails>
          </div>
        );
      })}
    </div>
  );
}

function TaskPicker<T extends { id: string; title: string }>({ items, active, onSelect, name, describe }: {
  items: T[];
  active: string;
  onSelect: (id: string) => void;
  name: string;
  describe: (item: T) => string;
}) {
  return (
    <div role="group" aria-label={name} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <button
          key={item.id}
          aria-pressed={item.id === active}
          onClick={() => onSelect(item.id)}
          className={`rounded-xl border px-4 py-3 text-left ${item.id === active ? 'border-indigo-400 bg-indigo-50 text-indigo-950' : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400'}`}
        >
          <span className="block text-sm font-bold">{item.title}</span>
          <span className="mt-1 block text-xs text-slate-600">{describe(item)}</span>
        </button>
      ))}
    </div>
  );
}

export function PassagePractice({ passages, ...actions }: PracticeActions & { passages: EnglishPassage[] }) {
  const [active, setActive] = useState(passages[0].id);
  const passage = passages.find((item) => item.id === active) ?? passages[0];
  const passageRef = useRef<HTMLElement>(null);
  const questionsRef = useRef<HTMLElement>(null);
  const returnTo = useRef<string>();

  function goTo(target: HTMLElement | null) {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="space-y-5">
      <TaskPicker items={passages} active={passage.id} onSelect={(id) => {
        returnTo.current = undefined;
        setActive(id);
      }} name="Reading passages" describe={(item) => `${item.genre} · ${item.level}`} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <article ref={passageRef} tabIndex={0} aria-label={`Passage: ${passage.title}`} className={`${panelClass} scroll-mt-24 bg-[#fffdf7] xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto`}>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-600"><BookOpen className="h-4 w-4" aria-hidden="true" /> {passage.genre}</div>
          <h2 className="mb-5 font-serif text-2xl font-bold leading-tight text-slate-900">{passage.title}</h2>
          <button onClick={() => goTo((returnTo.current && document.getElementById(returnTo.current)) || questionsRef.current)} className="mb-5 flex items-center gap-1.5 text-sm font-bold text-indigo-800 hover:underline xl:hidden"><ArrowDown className="h-4 w-4" aria-hidden="true" /> Jump to questions</button>
          <div className="space-y-4">
            {passage.paragraphs.map((paragraph, index) => (
              <div key={paragraph} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-2">
                <span className="rounded bg-amber-100/60 px-1 py-0.5 text-center text-xs font-bold text-amber-900" aria-label={`Paragraph ${index + 1}`}>{index + 1}</span>
                <p className="font-serif text-[16px] leading-relaxed text-slate-800">{paragraph}</p>
              </div>
            ))}
          </div>
        </article>
        <section key={passage.id} ref={questionsRef} tabIndex={-1} aria-label="Passage questions" className="min-w-0 scroll-mt-24 space-y-5">
          <WrittenQuestions questions={passage.questions} {...actions} onShowPassage={(responseId) => {
            returnTo.current = responseId;
            goTo(passageRef.current);
          }} />
          {!!passage.checks?.length && (
            <section className="space-y-3" aria-label="Passage quick check">
              <h2 className="text-lg font-bold text-slate-900">Passage quick check</h2>
              <QuickChecks checks={passage.checks} {...actions} />
            </section>
          )}
        </section>
      </div>
    </div>
  );
}

function wordTarget(assignment: EnglishAssignment) {
  return assignment.minWords ? `${assignment.minWords}–${assignment.maxWords} words` : `Up to ${assignment.maxWords} words`;
}

export function WritingPractice({ assignments, progress, onResponse, onMark }: Pick<PracticeActions, 'progress' | 'onResponse' | 'onMark'> & { assignments: EnglishAssignment[] }) {
  const [active, setActive] = useState(assignments[0].id);
  const assignment = assignments.find((item) => item.id === active) ?? assignments[0];
  const id = useId();
  const draft = progress.responses?.[assignment.id] ?? '';
  const words = draft.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  const totalMarks = assignment.rubric.reduce((sum, item) => sum + item.marks, 0);
  const score = assignment.rubric.reduce((sum, _, index) => sum + (progress.marks?.[`${assignment.id}-${index}`] ?? 0), 0);

  return (
    <div className="space-y-5">
      <TaskPicker items={assignments} active={assignment.id} onSelect={setActive} name="Writing tasks" describe={wordTarget} />
      <div key={assignment.id} className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className={`${panelClass} space-y-4`}>
          <div className="flex items-start gap-2">
            <FilePenLine className="mt-1 h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-bold leading-tight text-slate-900">{assignment.title}</h2>
          </div>
          <MathMarkdown content={assignment.prompt} />
          {assignment.source && (
            <div className="rounded-xl border border-amber-100 bg-[#fffdf7] p-4">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Source text</h3>
              <MathMarkdown content={assignment.source} />
            </div>
          )}
        </div>
        <div className={`${panelClass} space-y-4`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={id} className="text-base font-bold">Your draft</label>
            <p id={`${id}-count`} className={`text-xs font-semibold ${words > assignment.maxWords ? 'text-rose-700' : 'text-slate-600'}`}>
              {words} {words === 1 ? 'word' : 'words'} · Target {wordTarget(assignment).toLowerCase()}
            </p>
          </div>
          <textarea id={id} aria-describedby={`${id}-count`} rows={12} className={textAreaClass} value={draft} onChange={(event) => onResponse(assignment.id, event.target.value)} placeholder="Plan and write your response here" />
          <ModelDetails title="Show model response and marking rubric">
            <MathMarkdown content={assignment.model} />
            <p className="border-t border-indigo-100 pt-3 font-bold">Self-marking · {score}/{totalMarks}</p>
            <ul className="space-y-3">
              {assignment.rubric.map((criterion, index) => {
                const markId = `${assignment.id}-${index}`;
                return (
                  <li key={criterion.label} className="rounded-lg border border-indigo-100 bg-white p-3">
                    <p className="mb-1 font-bold">{criterion.label} · {criterion.marks} {criterion.marks === 1 ? 'mark' : 'marks'}</p>
                    <p className="mb-2">{criterion.guidance}</p>
                    <MarkSelect label={`Marks awarded for ${criterion.label}`} total={criterion.marks} value={progress.marks?.[markId]} onChange={(mark) => onMark(markId, mark)} />
                  </li>
                );
              })}
            </ul>
          </ModelDetails>
        </div>
      </div>
    </div>
  );
}
