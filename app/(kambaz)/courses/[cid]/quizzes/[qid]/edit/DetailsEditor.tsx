"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  MdFormatBold,
  MdFormatItalic,
  MdFormatListBulleted,
  MdFormatListNumbered,
  MdFormatUnderlined,
} from "react-icons/md";
import type { Quiz } from "../../../../client";
import { GROUPS, QUIZ_TYPES, SHOW_ANSWERS } from "../../format";

const toInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const fromInput = (value: string) => (value ? new Date(value).toISOString() : null);

const TOOLS = [
  { command: "bold", label: "Bold", icon: <MdFormatBold /> },
  { command: "italic", label: "Italic", icon: <MdFormatItalic /> },
  { command: "underline", label: "Underline", icon: <MdFormatUnderlined /> },
  { command: "insertUnorderedList", label: "Bulleted list", icon: <MdFormatListBulleted /> },
  { command: "insertOrderedList", label: "Numbered list", icon: <MdFormatListNumbered /> },
];

const countWords = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").split(/\s+/).filter(Boolean).length;

export function RichText({ id, label, html, onChange }: { id: string; label: string; html: string; onChange: (html: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = html;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="rounded border border-neutral-300 focus-within:border-blue-500">
      <div className="flex gap-0.5 border-b border-neutral-200 px-1 py-1">
        {TOOLS.map(({ command, label: tool, icon }) => (
          <button
            key={command}
            type="button"
            aria-label={tool}
            title={tool}
            // mousedown keeps the text selection in the editor
            onMouseDown={(e) => {
              e.preventDefault();
              document.execCommand(command);
              onChange(ref.current?.innerHTML ?? "");
            }}
            className="flex size-7 items-center justify-center rounded text-lg leading-none text-neutral-700 hover:bg-neutral-100"
          >
            {icon}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline
        aria-label={label}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="min-h-28 px-3 py-2 outline-none [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
      />
      <div className="border-t border-neutral-200 px-3 py-1 text-right text-xs text-neutral-500">
        {countWords(html)} words
      </div>
    </div>
  );
}

function Row({ label, htmlFor, children }: { label?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] items-start gap-4">
      <label htmlFor={htmlFor} className="pt-1.5 text-right text-neutral-700">{label}</label>
      <div>{children}</div>
    </div>
  );
}

function Check({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex items-center gap-2">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4" />
      {label}
    </label>
  );
}

const field = "rounded border border-neutral-300 px-2 py-1.5 focus:border-blue-500 focus:outline-none";
const small = "w-16 rounded border border-neutral-300 px-2 py-1 focus:border-blue-500 focus:outline-none";

export default function DetailsEditor({ quiz, setQuiz }: { quiz: Quiz; setQuiz: (quiz: Quiz) => void }) {
  const set = (changes: Partial<Quiz>) => setQuiz({ ...quiz, ...changes });

  return (
    <div className="flex flex-col gap-5">
      <input
        id="wd-quiz-title"
        aria-label="Quiz title"
        value={quiz.title}
        onChange={(e) => set({ title: e.target.value })}
        className={`${field} w-full max-w-md`}
      />

      <div>
        {/* a <label> can't point at a contentEditable div; RichText names itself with aria-label */}
        <p className="mb-1 text-neutral-700">Quiz Instructions:</p>
        <RichText id="wd-quiz-description" label="Quiz instructions" html={quiz.description} onChange={(description) => set({ description })} />
      </div>

      <Row label="Quiz Type" htmlFor="wd-quiz-type">
        <select
          id="wd-quiz-type"
          value={quiz.quizType}
          onChange={(e) => set({ quizType: e.target.value as Quiz["quizType"] })}
          className={`${field} w-64`}
        >
          {Object.entries(QUIZ_TYPES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Row>

      <Row label="Assignment Group" htmlFor="wd-quiz-group">
        <select
          id="wd-quiz-group"
          value={quiz.assignmentGroup}
          onChange={(e) => set({ assignmentGroup: e.target.value as Quiz["assignmentGroup"] })}
          className={`${field} w-64`}
        >
          {Object.entries(GROUPS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Row>

      <Row>
        <h3 className="mb-3 font-semibold">Options</h3>
        <div className="flex flex-col gap-3">
          <Check id="wd-quiz-shuffle" label="Shuffle Answers" checked={quiz.shuffleAnswers} onChange={(v) => set({ shuffleAnswers: v })} />
          <label htmlFor="wd-quiz-time-limit" className="flex items-center gap-2">
            Time Limit
            <input
              id="wd-quiz-time-limit"
              type="number"
              min={1}
              value={quiz.timeLimit}
              onChange={(e) => set({ timeLimit: Number(e.target.value) })}
              className={small}
            />
            Minutes
          </label>
          <div className="rounded border border-neutral-300 p-3">
            <Check id="wd-quiz-multiple" label="Allow Multiple Attempts" checked={quiz.multipleAttempts} onChange={(v) => set({ multipleAttempts: v })} />
            {quiz.multipleAttempts && (
              <label htmlFor="wd-quiz-attempts" className="mt-2 ml-6 flex items-center gap-2">
                Allowed Attempts
                <input
                  id="wd-quiz-attempts"
                  type="number"
                  min={1}
                  value={quiz.howManyAttempts}
                  onChange={(e) => set({ howManyAttempts: Number(e.target.value) })}
                  className={small}
                />
              </label>
            )}
          </div>
          <Check id="wd-quiz-one-question" label="Show one question at a time" checked={quiz.oneQuestionAtATime} onChange={(v) => set({ oneQuestionAtATime: v })} />
          <Check id="wd-quiz-lock" label="Lock questions after answering" checked={quiz.lockQuestionsAfterAnswering} onChange={(v) => set({ lockQuestionsAfterAnswering: v })} />
          <Check id="wd-quiz-webcam" label="Webcam required" checked={quiz.webcamRequired} onChange={(v) => set({ webcamRequired: v })} />
          <label htmlFor="wd-quiz-show-answers" className="flex items-center gap-2">
            Show correct answers
            <select
              id="wd-quiz-show-answers"
              value={quiz.showCorrectAnswers || "NEVER"}
              onChange={(e) => set({ showCorrectAnswers: e.target.value as Quiz["showCorrectAnswers"] })}
              className={field}
            >
              {Object.entries(SHOW_ANSWERS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label htmlFor="wd-quiz-access-code" className="flex items-center gap-2">
            Access code
            <input
              id="wd-quiz-access-code"
              value={quiz.accessCode ?? ""}
              onChange={(e) => set({ accessCode: e.target.value })}
              placeholder="None"
              className={`${field} w-48`}
            />
          </label>
        </div>
      </Row>

      <Row label="Assign">
        <div className="flex flex-col gap-4 rounded border border-neutral-300 p-4">
          <label htmlFor="wd-quiz-due" className="flex flex-col gap-1 font-semibold">
            Due
            <input
              id="wd-quiz-due"
              type="datetime-local"
              value={toInput(quiz.dueDate)}
              onChange={(e) => set({ dueDate: fromInput(e.target.value) })}
              className={`${field} font-normal`}
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label htmlFor="wd-quiz-available" className="flex flex-col gap-1 font-semibold">
              Available from
              <input
                id="wd-quiz-available"
                type="datetime-local"
                value={toInput(quiz.availableDate)}
                onChange={(e) => set({ availableDate: fromInput(e.target.value) })}
                className={`${field} font-normal`}
              />
            </label>
            <label htmlFor="wd-quiz-until" className="flex flex-col gap-1 font-semibold">
              Until
              <input
                id="wd-quiz-until"
                type="datetime-local"
                value={toInput(quiz.untilDate)}
                onChange={(e) => set({ untilDate: fromInput(e.target.value) })}
                className={`${field} font-normal`}
              />
            </label>
          </div>
        </div>
      </Row>
    </div>
  );
}
