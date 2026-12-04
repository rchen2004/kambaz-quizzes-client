"use client";

import { useState } from "react";
import { FaCheck, FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import type { Choice, Question } from "../../../../client";
import { QUESTION_TYPES } from "../../format";
import { RichText } from "./DetailsEditor";

const HINTS: Record<Question["type"], string> = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then list every possible correct answer for the blank. Answers are not case sensitive.",
};

const field = "rounded border border-neutral-300 px-2 py-1.5 focus:border-blue-500 focus:outline-none";
const iconButton = "flex size-8 items-center justify-center rounded text-neutral-600 hover:bg-neutral-200";
const richHtml = "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

const choice = (): Choice => ({ _id: crypto.randomUUID(), text: "", correct: false });

const newQuestion = (): Question => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "",
  points: 1,
  question: "",
  choices: [{ ...choice(), correct: true }, choice()],
  correctAnswer: true,
  possibleAnswers: [""],
});

// returns a problem with the answer key, or "" if the question can be saved
function problem(q: Question) {
  if (!(q.points >= 0)) return "Points must be 0 or more.";
  if (q.type === "MULTIPLE_CHOICE") {
    if (q.choices.length < 2) return "Add at least two choices.";
    if (q.choices.some((c) => !c.text.trim())) return "Fill in or remove the empty choices.";
    if (!q.choices.some((c) => c.correct)) return "Select the correct choice.";
  }
  if (q.type === "FILL_IN_BLANK" && !(q.possibleAnswers ?? []).some((a) => a.trim())) {
    return "Add at least one possible answer.";
  }
  return "";
}

function AnswerKey({ q }: { q: Question }) {
  const row = (text: string, correct: boolean, key: string) => (
    <li key={key} className={`flex items-center gap-2 ${correct ? "font-semibold text-green-700" : ""}`}>
      <span className="w-4">{correct && <FaCheck aria-label="Correct answer" />}</span>
      {text}
    </li>
  );
  if (q.type === "MULTIPLE_CHOICE") {
    return <ul className="m-0 list-none p-0">{q.choices.map((c) => row(c.text, !!c.correct, c._id))}</ul>;
  }
  if (q.type === "TRUE_FALSE") {
    return <ul className="m-0 list-none p-0">{[true, false].map((v) => row(v ? "True" : "False", q.correctAnswer === v, String(v)))}</ul>;
  }
  return <p className="m-0">Possible answers: <b>{(q.possibleAnswers ?? []).join(", ")}</b></p>;
}

function QuestionEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: Question;
  onSave: (q: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState(initial);
  const [error, setError] = useState("");
  const set = (changes: Partial<Question>) => setQ({ ...q, ...changes });
  const setChoice = (id: string, changes: Partial<Choice>) =>
    set({ choices: q.choices.map((c) => (c._id === id ? { ...c, ...changes } : c)) });
  const setAnswer = (i: number, value: string) =>
    set({ possibleAnswers: (q.possibleAnswers ?? []).map((a, j) => (j === i ? value : a)) });

  function save() {
    const message = problem(q);
    if (message) return setError(message);
    onSave({ ...q, possibleAnswers: (q.possibleAnswers ?? []).map((a) => a.trim()).filter(Boolean) });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-100 p-3">
        <input
          aria-label="Question title"
          placeholder="Question title"
          value={q.title}
          onChange={(e) => set({ title: e.target.value })}
          className={`${field} w-56`}
        />
        <select
          aria-label="Question type"
          value={q.type}
          onChange={(e) => set({ type: e.target.value as Question["type"] })}
          className={field}
        >
          {Object.entries(QUESTION_TYPES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <label className="ml-auto flex items-center gap-2">
          pts:
          <input
            type="number"
            min={0}
            value={q.points}
            onChange={(e) => set({ points: Number(e.target.value) })}
            className={`${field} w-20`}
          />
        </label>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <p className="m-0 text-neutral-600">{HINTS[q.type]}</p>
        <div>
          <p className="mb-1 font-semibold">Question:</p>
          <RichText id={`question-${q._id}`} label="Question text" html={q.question} onChange={(question) => set({ question })} />
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Answers:</legend>
          {q.type === "MULTIPLE_CHOICE" && (
            <div className="flex flex-col gap-2">
              {q.choices.map((c, i) => (
                <div key={c._id} className="flex items-start gap-2">
                  <label className={`flex w-36 shrink-0 items-center gap-2 pt-2 ${c.correct ? "font-semibold text-green-700" : "text-neutral-600"}`}>
                    <input
                      type="radio"
                      name={`correct-${q._id}`}
                      checked={!!c.correct}
                      onChange={() => set({ choices: q.choices.map((x) => ({ ...x, correct: x._id === c._id })) })}
                      className="size-4"
                    />
                    {c.correct ? "Correct Answer" : "Possible Answer"}
                  </label>
                  <textarea
                    aria-label={`Choice ${i + 1}`}
                    rows={2}
                    value={c.text}
                    onChange={(e) => setChoice(c._id, { text: e.target.value })}
                    className={`${field} grow`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove choice ${i + 1}`}
                    onClick={() => set({ choices: q.choices.filter((x) => x._id !== c._id) })}
                    className={iconButton}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => set({ choices: [...q.choices, choice()] })}
                className="flex items-center gap-1 self-end text-red-600 hover:underline"
              >
                <FaPlus /> Add Another Answer
              </button>
            </div>
          )}

          {q.type === "TRUE_FALSE" && (
            <div className="flex flex-col gap-2">
              {[true, false].map((v) => (
                <label key={String(v)} className={`flex items-center gap-2 ${q.correctAnswer === v ? "font-semibold text-green-700" : ""}`}>
                  <input
                    type="radio"
                    name={`tf-${q._id}`}
                    checked={q.correctAnswer === v}
                    onChange={() => set({ correctAnswer: v })}
                    className="size-4"
                  />
                  {v ? "True" : "False"}
                </label>
              ))}
            </div>
          )}

          {q.type === "FILL_IN_BLANK" && (
            <div className="flex flex-col gap-2">
              {(q.possibleAnswers ?? []).map((a, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-36 shrink-0 text-neutral-600">Possible Answer</span>
                  <input
                    aria-label={`Possible answer ${i + 1}`}
                    value={a}
                    onChange={(e) => setAnswer(i, e.target.value)}
                    className={`${field} grow`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove possible answer ${i + 1}`}
                    onClick={() => set({ possibleAnswers: (q.possibleAnswers ?? []).filter((_, j) => j !== i) })}
                    className={iconButton}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => set({ possibleAnswers: [...(q.possibleAnswers ?? []), ""] })}
                className="flex items-center gap-1 self-end text-red-600 hover:underline"
              >
                <FaPlus /> Add Another Answer
              </button>
            </div>
          )}
        </fieldset>

        {error && <p role="alert" className="m-0 text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-neutral-200 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 hover:bg-neutral-200"
          >
            Cancel
          </button>
          <button type="button" onClick={save} className="rounded bg-red-600 px-4 py-1.5 text-white hover:bg-red-700">
            Update Question
          </button>
        </div>
      </div>
    </>
  );
}

export default function QuestionsEditor({
  questions,
  setQuestions,
}: {
  questions: Question[];
  setQuestions: (questions: Question[]) => void;
}) {
  const [editing, setEditing] = useState<string[]>([]);
  const [added, setAdded] = useState<Question[]>([]);
  const stopEditing = (id: string) => setEditing((ids) => ids.filter((x) => x !== id));
  const all = [...questions, ...added];

  function save(q: Question) {
    if (added.some((x) => x._id === q._id)) {
      setQuestions([...questions, q]);
      setAdded(added.filter((x) => x._id !== q._id));
    } else {
      setQuestions(questions.map((x) => (x._id === q._id ? q : x)));
    }
    stopEditing(q._id);
  }

  function cancel(q: Question) {
    setAdded(added.filter((x) => x._id !== q._id));
    stopEditing(q._id);
  }

  function remove(q: Question, n: number) {
    if (!window.confirm(`Delete ${q.title || `Question ${n}`}?`)) return;
    setQuestions(questions.filter((x) => x._id !== q._id));
  }

  function addQuestion() {
    const q = newQuestion();
    setAdded([...added, q]);
    setEditing([...editing, q._id]);
  }

  return (
    <div id="wd-quiz-questions" className="flex flex-col gap-4">
      {all.length === 0 && <p className="m-0 text-neutral-600">This quiz has no questions yet.</p>}
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {all.map((q, i) => (
          <li key={q._id} className="overflow-hidden rounded border border-neutral-300">
            {editing.includes(q._id) ? (
              <QuestionEditor initial={q} onSave={save} onCancel={() => cancel(q)} />
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-neutral-300 bg-neutral-100 px-4 py-2">
                  <span className="font-semibold">{q.title || `Question ${i + 1}`}</span>
                  <span className="text-neutral-500">{QUESTION_TYPES[q.type]}</span>
                  <span className="ml-auto">{q.points} pts</span>
                  <button type="button" aria-label={`Edit question ${i + 1}`} title="Edit" onClick={() => setEditing([...editing, q._id])} className={iconButton}>
                    <FaPencilAlt />
                  </button>
                  <button type="button" aria-label={`Delete question ${i + 1}`} title="Delete" onClick={() => remove(q, i + 1)} className={iconButton}>
                    <FaTrash />
                  </button>
                </div>
                <div className="flex flex-col gap-3 p-4">
                  <div className={richHtml} dangerouslySetInnerHTML={{ __html: q.question }} />
                  <AnswerKey q={q} />
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
      <button
        id="wd-add-question"
        type="button"
        onClick={addQuestion}
        className="flex items-center gap-1 self-center rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 hover:bg-neutral-200"
      >
        <FaPlus /> New Question
      </button>
    </div>
  );
}
