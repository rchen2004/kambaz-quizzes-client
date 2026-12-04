"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";
import { fmt, GROUPS, QUIZ_TYPES, SHOW_ANSWERS } from "../format";

const yesNo = (b: boolean) => (b ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [latest, setLatest] = useState<client.Attempt | null>(null);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    // students get a 404 for unpublished quizzes
    client.findQuizById(qid).then(setQuiz, () => setNotFound(true));
  }, [qid]);

  useEffect(() => {
    // students see their last attempt
    if (isFaculty) return;
    client.findMyLatestAttempt(qid).then(setLatest, () => {});
  }, [qid, isFaculty]);

  if (notFound) {
    return (
      <div id="wd-quiz-details">
        <p>This quiz could not be found.</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz) return null;

  const attempts = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const dates = (
    <table className="mt-6 w-full max-w-3xl border-collapse text-left text-sm">
      <thead>
        <tr className="border-b">
          <th className="p-2">Due</th>
          <th className="p-2">Available from</th>
          <th className="p-2">Until</th>
        </tr>
      </thead>
      <tbody>
        <tr className="border-b">
          <td className="p-2">{fmt(quiz.dueDate) || "-"}</td>
          <td className="p-2">{fmt(quiz.availableDate) || "-"}</td>
          <td className="p-2">{fmt(quiz.untilDate) || "-"}</td>
        </tr>
      </tbody>
    </table>
  );

  if (!isFaculty) {
    const { availableDate: from, untilDate: until } = quiz;
    const available =
      from && until ? `${fmt(from)} - ${fmt(until)}`
      : from ? `after ${fmt(from)}`
      : until ? `until ${fmt(until)}`
      : "";
    const locked =
      from && now < Date.parse(from) ? `This quiz is locked until ${fmt(from)}.`
      : until && now > Date.parse(until) ? `This quiz was locked ${fmt(until)}.`
      : "";
    const summary: [string, string | number][] = [
      ...(quiz.dueDate ? [["Due", fmt(quiz.dueDate)] as [string, string]] : []),
      ["Points", quiz.points],
      ["Questions", quiz.questions?.length ?? 0],
      ...(available ? [["Available", available] as [string, string]] : []),
      ["Time Limit", `${quiz.timeLimit} Minutes`],
      ...(quiz.multipleAttempts ? [["Allowed Attempts", attempts] as [string, number]] : []),
    ];

    return (
      <div id="wd-quiz-details">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-y px-1 py-3">
          {summary.map(([label, value]) => (
            <span key={label}>
              <b>{label}</b> {value}
            </span>
          ))}
        </div>
        {latest && (
          <p id="wd-last-attempt" className="mt-4">
            Last attempt: <b>{latest.score}</b> out of {latest.totalPoints} (attempt{" "}
            {latest.attemptNumber} of {attempts}).{" "}
            <Link href={`/courses/${cid}/quizzes/${qid}/results`}>View results</Link>
          </p>
        )}
        {locked ? (
          <p className="mt-4">{locked}</p>
        ) : latest && latest.attemptNumber >= attempts ? (
          <p className="mt-4">You have no attempts left for this quiz.</p>
        ) : (
          <Link
            id="wd-start-quiz"
            href={`/courses/${cid}/quizzes/${qid}/take`}
            className="mt-6 inline-block rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
          >
            Start Quiz
          </Link>
        )}
      </div>
    );
  }

  const rows: [string, string | number][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType]],
    ["Points", quiz.points],
    ["Assignment Group", GROUPS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", attempts],
    ["Show Correct Answers", SHOW_ANSWERS[quiz.showCorrectAnswers]],
    ["Access Code", quiz.accessCode || ""],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details">
      <div className="mb-4 flex justify-center gap-2 border-b pb-4">
        <Link
          id="wd-quiz-preview"
          href={`/courses/${cid}/quizzes/${qid}/preview`}
          className="rounded border bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Preview
        </Link>
        <Link
          id="wd-quiz-edit"
          href={`/courses/${cid}/quizzes/${qid}/edit`}
          className="inline-flex items-center gap-1 rounded border bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          <FaPencilAlt /> Edit
        </Link>
      </div>

      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
      <dl className="grid max-w-xl grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {dates}
    </div>
  );
}
