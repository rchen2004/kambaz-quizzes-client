"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../client";
import QuestionCard from "./QuestionCard";
import { fmt } from "./format";
import { useAccountContext } from "../../../account/AccountContext";

type Answers = Record<string, client.AnswerValue>;
type PreviewResult = Awaited<ReturnType<typeof client.previewAttempt>>;

// Returns a shuffled copy of the array
const shuffled = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

const isAnswered = (v: client.AnswerValue | undefined) =>
  v !== undefined && !(typeof v === "string" && v.trim() === "");

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Used by both Take Quiz (students) and Preview (faculty)
export default function TakeQuiz({ preview = false }: { preview?: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const rootId = preview ? "wd-quiz-preview" : "wd-take-quiz";

  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [latest, setLatest] = useState<client.Attempt | null>(null);
  const [loadError, setLoadError] = useState("");

  const [accessCode, setAccessCode] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [answers, setAnswers] = useState<Answers>({});
  const [current, setCurrent] = useState(0);
  // Furthest question reached; with "lock questions" on, earlier ones can't be changed
  const [furthest, setFurthest] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // Preview only: the graded answers after submitting
  const [result, setResult] = useState<PreviewResult | null>(null);

  useEffect(() => {
    Promise.all([
      client.findQuizById(qid),
      preview ? Promise.resolve(null) : client.findMyLatestAttempt(qid),
    ]).then(
      ([q, a]) => {
        // Shuffle once on load so the choice order stays fixed for this attempt
        setQuiz(
          q.shuffleAnswers
            ? { ...q, questions: q.questions.map((qn) => ({ ...qn, choices: shuffled(qn.choices) })) }
            : q
        );
        setLatest(a);
      },
      () => setLoadError("This quiz could not be found.")
    );
  }, [qid, preview]);

  const deadline =
    startedAt !== null && quiz && quiz.timeLimit > 0 ? startedAt + quiz.timeLimit * 60_000 : null;
  const remaining = deadline === null ? null : deadline - now;

  // Tick once a second while the quiz is in progress, and submit once when
  // time runs out. submitRef always holds the latest submit function, so it
  // sends the current answers.
  const submitRef = useRef<(auto?: boolean) => Promise<void>>(async () => {});
  useEffect(() => {
    if (startedAt === null) return;
    let autoSubmitted = false;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (deadline !== null && t >= deadline && !autoSubmitted) {
        autoSubmitted = true;
        void submitRef.current(true);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt, deadline]);

  async function submit(auto = false) {
    if (!quiz || submitting) return;
    const unanswered = quiz.questions.filter((q) => !isAnswered(answers[q._id])).length;
    if (!auto && unanswered > 0) {
      const ok = window.confirm(
        `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered. Submit anyway?`
      );
      if (!ok) return;
    }
    setSubmitting(true);
    setError("");
    const given = Object.entries(answers)
      .filter(([, v]) => isAnswered(v))
      .map(([question, answer]) => ({ question, answer }));
    try {
      if (preview) {
        setResult(await client.previewAttempt(qid, given));
        setStartedAt(null); // stops the timer
        setSubmitting(false);
        return;
      }
      await client.submitAttempt(qid, given, quiz.requiresAccessCode ? accessCode : undefined);
      router.push(`/courses/${cid}/quizzes/${qid}/results`);
    } catch (e) {
      setError(client.errorMessage(e, "Your quiz could not be submitted. Try again."));
      setSubmitting(false);
    }
  }

  useEffect(() => {
    submitRef.current = submit;
  });

  if (preview && !isFaculty) {
    return <p id={rootId}>Only faculty can preview quizzes.</p>;
  }
  if (loadError) {
    return (
      <div id={rootId}>
        <p>{loadError}</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz) return null;

  const backLink = (
    <Link href={`/courses/${cid}/quizzes/${qid}`} className="mt-4 inline-block">
      Back to quiz details
    </Link>
  );

  const editLink = (
    <Link
      id="wd-preview-edit-quiz"
      href={`/courses/${cid}/quizzes/${qid}/edit`}
      className="rounded border bg-neutral-100 px-4 py-1.5 text-neutral-900 no-underline"
    >
      Edit Quiz
    </Link>
  );

  const previewBanner = preview && (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded bg-red-50 p-3 text-sm text-red-800">
      <span>This is a preview of the quiz. Your answers won&apos;t be saved.</span>
      {editLink}
    </div>
  );

  // Preview results: score and each question marked right or wrong, with the answer key
  if (result) {
    const gradedById = new Map(result.answers.map((a) => [a.question, a]));
    return (
      <div id={rootId} className="max-w-3xl">
        {previewBanner}
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y py-3">
          <span id="wd-quiz-score" className="text-lg">
            Score: <b>{result.score}</b> out of {result.totalPoints}
          </span>
          <button
            id="wd-preview-again"
            type="button"
            className="rounded bg-red-600 px-4 py-1.5 font-medium text-white"
            onClick={() => {
              setResult(null);
              setAnswers({});
              setCurrent(0);
              setFurthest(0);
            }}
          >
            Preview again
          </button>
        </div>
        {quiz.questions.map((q, i) => {
          const graded = gradedById.get(q._id);
          return graded && <QuestionCard key={q._id} question={q} number={i + 1} graded={graded} />;
        })}
        {backLink}
      </div>
    );
  }

  // Checks before starting. The server enforces all of these again on submit.
  // Preview skips them: faculty can try the quiz at any time.
  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const used = latest?.attemptNumber ?? 0;
  const opensAt = quiz.availableDate ? Date.parse(quiz.availableDate) : null;
  const closesAt = quiz.untilDate ? Date.parse(quiz.untilDate) : null;
  const needsCode = !preview && quiz.requiresAccessCode;
  const blocked =
    preview ? ""
    : used >= allowed ? "You have no attempts left for this quiz."
    : opensAt !== null && now < opensAt ? `This quiz is not available until ${fmt(quiz.availableDate)}.`
    : closesAt !== null && now > closesAt ? "This quiz is closed."
    : "";

  if (startedAt === null && blocked) {
    return (
      <div id={rootId}>
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p>{blocked}</p>
        {latest && (
          <Link href={`/courses/${cid}/quizzes/${qid}/results`} className="me-4 mt-4 inline-block">
            View your last attempt
          </Link>
        )}
        {backLink}
      </div>
    );
  }

  // Start screen: instructions, attempts left, and the access code if needed
  if (startedAt === null) {
    return (
      <div id={rootId} className="max-w-3xl">
        {previewBanner}
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        {quiz.description && (
          <div className="mb-4" dangerouslySetInnerHTML={{ __html: quiz.description }} />
        )}
        <ul className="mb-4 list-disc ps-6 text-sm">
          <li>
            {quiz.questions.length} questions, {quiz.points} points
          </li>
          <li>{quiz.timeLimit > 0 ? `Time limit: ${quiz.timeLimit} minutes` : "No time limit"}</li>
          {!preview && (
            <li>
              Attempt {used + 1} of {allowed}
            </li>
          )}
          {quiz.oneQuestionAtATime && (
            <li>
              One question at a time
              {quiz.lockQuestionsAfterAnswering && "; you can't go back to a question once you move on"}
            </li>
          )}
        </ul>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (needsCode) {
              if (!accessCode.trim()) {
                setError("Enter the access code to start.");
                return;
              }
              try {
                await client.checkAccessCode(qid, accessCode);
              } catch (err) {
                setError(client.errorMessage(err, "The access code could not be checked. Try again."));
                return;
              }
            }
            setError("");
            const t = Date.now();
            setNow(t);
            setStartedAt(t);
          }}
        >
          {needsCode && (
            <label className="mb-3 block">
              <span className="mb-1 block font-medium">Access code</span>
              <input
                id="wd-access-code"
                className="rounded border px-2 py-1.5"
                value={accessCode}
                onChange={(e) => {
                  setAccessCode(e.target.value);
                  setError("");
                }}
              />
            </label>
          )}
          {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
          <button
            id="wd-begin-quiz"
            type="submit"
            className="rounded bg-red-600 px-4 py-2 font-medium text-white"
          >
            Begin Quiz
          </button>
        </form>
        {backLink}
      </div>
    );
  }

  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime && questions.length > 0;
  const locked = (i: number) => quiz.lockQuestionsAfterAnswering && i < furthest;
  const goTo = (i: number) => {
    setCurrent(i);
    setFurthest((f) => Math.max(f, i));
  };

  const card = (q: client.Question, i: number) => (
    <QuestionCard
      key={q._id}
      question={q}
      number={i + 1}
      value={answers[q._id]}
      disabled={submitting || locked(i)}
      onChange={(v) => setAnswers((a) => ({ ...a, [q._id]: v }))}
    />
  );

  return (
    <div id={rootId} className="flex flex-wrap gap-8">
      <div className="min-w-0 max-w-3xl grow">
        {previewBanner}
        <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-4 border-b pb-3 text-sm text-neutral-600">
          Started {fmt(new Date(startedAt).toISOString())}
        </p>

        {questions.length === 0 && <p>This quiz has no questions.</p>}
        {oneAtATime ? card(questions[current], current) : questions.map(card)}

        {oneAtATime && (
          <div className="mb-4 flex justify-between">
            <button
              type="button"
              className="rounded border bg-neutral-100 px-4 py-1.5 disabled:opacity-50"
              disabled={current === 0 || locked(current - 1)}
              onClick={() => goTo(current - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="rounded border bg-neutral-100 px-4 py-1.5 disabled:opacity-50"
              disabled={current === questions.length - 1}
              onClick={() => goTo(current + 1)}
            >
              Next
            </button>
          </div>
        )}

        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <div className="flex items-center justify-end gap-3 border p-3">
          <span className="text-sm text-neutral-600">
            {submitting ? "Submitting…" : "Quiz saved only when you submit"}
          </span>
          <button
            id="wd-submit-quiz"
            type="button"
            className="rounded bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
            disabled={submitting}
            onClick={() => void submit()}
          >
            Submit Quiz
          </button>
        </div>
      </div>

      <aside className="w-48 shrink-0 text-sm">
        {remaining !== null && (
          <p id="wd-quiz-timer" className={`mb-4 font-semibold ${remaining < 60_000 ? "text-red-700" : ""}`}>
            Time left: {clock(remaining)}
          </p>
        )}
        <h3 className="mb-2 text-base font-semibold">Questions</h3>
        <ol className="m-0 list-none p-0">
          {questions.map((q, i) => (
            <li key={q._id}>
              <button
                type="button"
                className={`w-full rounded px-2 py-1 text-left disabled:cursor-default disabled:opacity-50 ${
                  oneAtATime && i === current ? "bg-neutral-200" : ""
                }`}
                // without one-at-a-time every question is on the page, so jump by scrolling
                disabled={oneAtATime && locked(i)}
                onClick={() =>
                  oneAtATime
                    ? goTo(i)
                    : document.getElementById(`wd-question-${i + 1}`)?.scrollIntoView({ behavior: "smooth" })
                }
              >
                {isAnswered(answers[q._id]) ? "●" : "○"} Question {i + 1}
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
