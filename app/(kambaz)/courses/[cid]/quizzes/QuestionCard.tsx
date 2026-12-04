"use client";

import { FaCheck, FaTimes } from "react-icons/fa";
import type { AnswerValue, Choice, GradedAnswer, Question } from "../../client";

type Props = {
  question: Question;
  number: number;
  // Answering: the current answer and a change handler
  value?: AnswerValue;
  onChange?: (value: AnswerValue) => void;
  disabled?: boolean;
  // Display order of multiple choice options (e.g. shuffled); defaults to question.choices
  choices?: Choice[];
  // Reviewing: the graded answer from an attempt. When set, inputs are read-only.
  graded?: GradedAnswer;
};

const TRUE_FALSE: { label: string; value: boolean }[] = [
  { label: "True", value: true },
  { label: "False", value: false },
];

// Shows one quiz question, either to answer it (Take Quiz) or to review a
// graded answer (Results). Correct answers appear only when the attempt
// includes them (graded.correctAnswer).
export default function QuestionCard({
  question,
  number,
  value,
  onChange,
  disabled,
  choices = question.choices,
  graded,
}: Props) {
  const reviewing = Boolean(graded);
  const answer = reviewing ? graded?.answer : value;
  const key = graded?.correctAnswer;
  const revealed = key !== undefined;
  const name = `wd-question-${question._id}`;

  // Row style for one option while reviewing: green for the correct option
  // (when revealed), red for a wrong pick
  const optionClass = (picked: boolean, isKey: boolean) => {
    if (!reviewing) return "";
    if (revealed && isKey) return "bg-green-50 font-medium text-green-900";
    if (picked && !graded?.correct) return "bg-red-50 text-red-900";
    if (picked && graded?.correct) return "bg-green-50 font-medium text-green-900";
    return "";
  };

  const option = (id: string, label: string, picked: boolean, isKey: boolean, select: () => void) => (
    <label
      key={id}
      className={`flex cursor-pointer items-center gap-2 rounded px-2 py-2 ${optionClass(picked, isKey)}`}
    >
      <input
        type="radio"
        name={name}
        checked={picked}
        disabled={disabled || reviewing}
        onChange={select}
      />
      <span className="grow">{label}</span>
      {reviewing && revealed && isKey && <span className="text-xs">Correct answer</span>}
      {reviewing && picked && <span className="text-xs">Your answer</span>}
    </label>
  );

  return (
    <section
      id={`wd-question-${number}`}
      className={`mb-6 border ${
        reviewing ? (graded?.correct ? "border-green-600" : "border-red-600") : "border-neutral-300"
      }`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-4 py-2">
        <h3 className="m-0 flex items-center gap-2 text-base font-semibold">
          {reviewing &&
            (graded?.correct ? (
              <FaCheck className="text-green-700" aria-label="Correct" />
            ) : (
              <FaTimes className="text-red-700" aria-label="Incorrect" />
            ))}
          Question {number}
        </h3>
        <span className="text-sm text-neutral-700">
          {reviewing ? `${graded?.pointsEarned ?? 0} / ${question.points} pts` : `${question.points} pts`}
        </span>
      </header>

      <div className="px-4 py-3">
        <div className="mb-3" dangerouslySetInnerHTML={{ __html: question.question }} />

        {question.type === "MULTIPLE_CHOICE" && (
          <div className="flex flex-col divide-y border-t">
            {choices.map((c) =>
              option(c._id, c.text, answer === c._id, key === c._id, () => onChange?.(c._id))
            )}
          </div>
        )}

        {question.type === "TRUE_FALSE" && (
          <div className="flex flex-col divide-y border-t">
            {TRUE_FALSE.map((tf) =>
              option(
                String(tf.value),
                tf.label,
                // accept "true"/"false" strings from older attempts too
                answer !== undefined && answer !== null && String(answer) === String(tf.value),
                revealed && String(key) === String(tf.value),
                () => onChange?.(tf.value)
              )
            )}
          </div>
        )}

        {question.type === "FILL_IN_BLANK" && (
          <div>
            <input
              type="text"
              aria-label={`Answer for question ${number}`}
              className={`w-full max-w-md rounded border px-2 py-1.5 ${
                reviewing ? (graded?.correct ? "border-green-600" : "border-red-600") : ""
              }`}
              value={typeof answer === "string" ? answer : ""}
              readOnly={reviewing}
              disabled={disabled}
              onChange={(e) => onChange?.(e.target.value)}
            />
            {reviewing && !answer && <p className="mt-1 text-sm text-red-800">No answer given.</p>}
            {reviewing && revealed && Array.isArray(key) && (
              <p className="mt-2 text-sm text-green-900">
                <b>Accepted answers:</b> {key.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
