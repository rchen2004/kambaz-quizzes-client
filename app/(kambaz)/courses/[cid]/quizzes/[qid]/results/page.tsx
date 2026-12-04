"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as client from "../../../../client";
import QuestionCard from "../../QuestionCard";
import { fmt } from "../../format";

// The student's latest attempt - score, and each question marked right or wrong,
// with correct answers when showCorrectAnswers allows it
export default function QuizResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [attempt, setAttempt] = useState<client.Attempt | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [now] = useState(() => Date.now());

  useEffect(() => {
    Promise.all([client.findQuizById(qid), client.findMyLatestAttempt(qid)]).then(
      ([q, a]) => {
        setQuiz(q);
        setAttempt(a);
        setLoaded(true);
      },
      () => setLoadError("This quiz could not be found.")
    );
  }, [qid]);

  const detailsLink = (
    <Link href={`/courses/${cid}/quizzes/${qid}`} className="inline-block">
      Back to quiz details
    </Link>
  );

  if (loadError) {
    return (
      <div id="wd-quiz-results">
        <p>{loadError}</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!loaded || !quiz) return null;

  if (!attempt) {
    return (
      <div id="wd-quiz-results">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-4">You haven&apos;t taken this quiz yet.</p>
        {detailsLink}
      </div>
    );
  }

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const attemptsLeft = Math.max(0, allowed - attempt.attemptNumber);
  const closed =
    (quiz.availableDate && now < Date.parse(quiz.availableDate)) ||
    (quiz.untilDate && now > Date.parse(quiz.untilDate));
  const gradedById = new Map(attempt.answers.map((a) => [a.question, a]));

  return (
    <div id="wd-quiz-results" className="max-w-3xl">
      <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
      <p className="mb-4 text-sm text-neutral-600">
        Attempt {attempt.attemptNumber} of {allowed}, submitted {fmt(attempt.submittedAt)}
      </p>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y py-3">
        <span id="wd-quiz-score" className="text-lg">
          Score: <b>{attempt.score}</b> out of {attempt.totalPoints}
        </span>
        <span className="flex gap-4">
          {attemptsLeft > 0 && !closed && (
            <Link
              id="wd-retake-quiz"
              href={`/courses/${cid}/quizzes/${qid}/take`}
              className="rounded bg-red-600 px-4 py-1.5 font-medium text-white no-underline"
            >
              Take the quiz again ({attemptsLeft} left)
            </Link>
          )}
          {detailsLink}
        </span>
      </div>

      {!attempt.answersRevealed && (
        <p className="mb-4 rounded bg-neutral-100 p-3 text-sm">
          Correct answers are hidden
          {quiz.showCorrectAnswers === "AFTER_LAST_ATTEMPT" && " until you've used all your attempts"}
          {quiz.showCorrectAnswers === "AFTER_DUE_DATE" && quiz.dueDate && ` until ${fmt(quiz.dueDate)}`}
          .
        </p>
      )}

      {quiz.questions.map((q, i) => {
        const graded = gradedById.get(q._id);
        // A question added after this attempt was submitted has no grade
        if (!graded) return null;
        return <QuestionCard key={q._id} question={q} number={i + 1} graded={graded} />;
      })}
    </div>
  );
}
