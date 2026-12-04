"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan } from "react-icons/fa";
import GreenCheckmark from "../../../modules/GreenCheckmark";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../../../client";
import DetailsEditor from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";

const TABS = ["Details", "Questions"] as const;

export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  // the editor works on a draft; nothing reaches the server until Save
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Details");
  const [error, setError] = useState("");

  useEffect(() => {
    client.findQuizById(qid).then(setQuiz, () => setError("This quiz could not be found."));
  }, [qid]);

  if (!isFaculty) return <p>Only faculty can edit quizzes.</p>;
  if (!quiz) return error ? <p>{error}</p> : null;
  const points = quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

  async function save(publish: boolean) {
    if (!quiz) return;
    try {
      await client.updateQuiz(publish ? { ...quiz, published: true } : quiz);
      router.push(publish ? `/courses/${cid}/quizzes` : `/courses/${cid}/quizzes/${qid}`);
    } catch {
      // stay on the page so unsaved edits aren't lost
      setError("Could not save the quiz. Please try again.");
    }
  }

  return (
    <div id="wd-quiz-editor" className="max-w-3xl text-sm">
      <div className="mb-3 flex items-center justify-end gap-4 border-b pb-3 text-neutral-600">
        <span>
          Points <b className="text-neutral-900">{points}</b>
        </span>
        <span className="flex items-center gap-1">
          {quiz.published ? <><GreenCheckmark /> Published</> : <><FaBan className="text-neutral-500" /> Not Published</>}
        </span>
      </div>

      <div role="tablist" className="mb-5 flex border-b border-neutral-300">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px rounded-t border px-4 py-2 ${
              tab === t
                ? "border-neutral-300 border-b-white bg-white text-neutral-900"
                : "border-transparent text-red-600 hover:bg-neutral-100"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div hidden={tab !== "Details"}>
        <DetailsEditor quiz={quiz} setQuiz={setQuiz} />
      </div>
      <div hidden={tab !== "Questions"}>
        <QuestionsEditor
          questions={quiz.questions}
          setQuestions={(questions) => setQuiz((q) => q && { ...q, questions })}
        />
      </div>

      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}

      <div className="mt-8 flex justify-end gap-2 border-y py-3">
        <Link
          id="wd-quiz-cancel"
          href={`/courses/${cid}/quizzes`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline hover:bg-neutral-200"
        >
          Cancel
        </Link>
        <button
          id="wd-quiz-save-publish"
          type="button"
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200"
        >
          Save &amp; Publish
        </button>
        <button
          id="wd-quiz-save"
          type="button"
          onClick={() => save(false)}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}
