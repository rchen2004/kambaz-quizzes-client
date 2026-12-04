"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCaretDown, FaCaretRight, FaPlus, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import GreenCheckmark from "../modules/GreenCheckmark";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";
import { fmt, GROUPS } from "./format";

function availability(quiz: client.Quiz, now: number) {
  if (quiz.availableDate && now < Date.parse(quiz.availableDate)) {
    return `Not available until ${fmt(quiz.availableDate)}`;
  }
  if (quiz.untilDate && now > Date.parse(quiz.untilDate)) return "Closed";
  return "Available";
}

const byDate = (key: "dueDate" | "availableDate") => (a: client.Quiz, b: client.Quiz) =>
  (a[key] ? Date.parse(a[key]) : Infinity) - (b[key] ? Date.parse(b[key]) : Infinity);

const SORTS = {
  name: { label: "Name", compare: (a: client.Quiz, b: client.Quiz) => a.title.localeCompare(b.title) },
  dueDate: { label: "Due date", compare: byDate("dueDate") },
  availableDate: { label: "Available date", compare: byDate("availableDate") },
};
type SortKey = keyof typeof SORTS;

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [quizzes, setQuizzes] = useState<client.Quiz[]>([]);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  async function loadQuizzes() {
    try {
      setQuizzes(await client.findQuizzesForCourse(cid));
    } catch {
      setQuizzes([]);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load replaces the empty list
    void loadQuizzes();
    // reload when the user changes: the server returns unpublished quizzes only to faculty
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cid, currentUser?._id]);

  async function addQuiz() {
    const quiz = await client.createQuizForCourse(cid);
    router.push(`/courses/${cid}/quizzes/${quiz._id}`);
  }

  async function togglePublish(quiz: client.Quiz) {
    setMenuFor(null);
    await client.updateQuiz({ _id: quiz._id, published: !quiz.published });
    await loadQuizzes();
  }

  async function removeQuiz(quiz: client.Quiz) {
    setMenuFor(null);
    if (!window.confirm(`Are you sure you want to delete ${quiz.title}?`)) return;
    await client.deleteQuiz(quiz._id);
    await loadQuizzes();
  }

  const [now] = useState(() => Date.now());
  const [sortBy, setSortBy] = useState<SortKey | null>(null);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const sorted = sortBy ? [...quizzes].sort(SORTS[sortBy].compare) : quizzes;

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <input
          id="wd-search-quiz"
          placeholder="Search for Quiz"
          className="rounded border px-3 py-1.5 text-sm"
        />
        <label className="ml-auto flex items-center gap-2 text-sm">
          Sort by
          <select
            id="wd-sort-quizzes"
            value={sortBy ?? ""}
            onChange={(e) => setSortBy((e.target.value || null) as SortKey | null)}
            className="rounded border px-2 py-1.5"
          >
            <option value="">Default</option>
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORTS[key].label}
              </option>
            ))}
          </select>
        </label>
        {isFaculty && (
          <button
            id="wd-add-quiz"
            type="button"
            onClick={addQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      {quizzes.length === 0 ? (
        <>
          <h3 className="mb-0 rounded-t bg-neutral-200 p-3 text-lg">Quizzes</h3>
          <p id="wd-quizzes-empty" className="border border-t-0 p-4 text-neutral-600">
            {isFaculty
              ? "No quizzes yet. Click + Quiz to add one."
              : "No quizzes are available for this course yet."}
          </p>
        </>
      ) : (
        Object.entries(GROUPS).map(([group, label]) => {
          const inGroup = sorted.filter((q) => (q.assignmentGroup || "QUIZZES") === group);
          if (inGroup.length === 0) return null;
          const open = !collapsed.includes(group);
          return (
            <section key={group} className="mb-5">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setCollapsed(open ? [...collapsed, group] : collapsed.filter((g) => g !== group))}
                className="flex w-full items-center gap-2 rounded-t border border-neutral-300 bg-neutral-200 p-3 text-left text-lg"
              >
                {open ? <FaCaretDown /> : <FaCaretRight />}
                {label}
                <span className="ml-auto text-sm text-neutral-600">
                  {inGroup.length} {inGroup.length === 1 ? "quiz" : "quizzes"}
                </span>
              </button>
              {open && (
                <ul className="wd-quiz-list m-0 list-none p-0">
                  {inGroup.map((quiz) => (
                    <li
                      key={quiz._id}
                      className="wd-quiz-list-item flex items-center gap-3 border border-t-0 border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
                    >
                      <FaRocket className="shrink-0 text-xl text-green-700" />
                      <div className="grow">
                        <Link
                          href={`/courses/${cid}/quizzes/${quiz._id}`}
                          className="wd-quiz-link font-semibold text-neutral-900 no-underline"
                        >
                          {quiz.title}
                        </Link>
                        <div className="mt-1 text-sm text-neutral-600">
                          <b>{availability(quiz, now)}</b>
                          {quiz.dueDate && <> | <b>Due</b> {fmt(quiz.dueDate)}</>}
                          {" | "}
                          {quiz.points} pts | {quiz.questions?.length ?? 0} Questions
                        </div>
                      </div>
        
                      {isFaculty && (
                        <>
                          <button
                            type="button"
                            onClick={() => togglePublish(quiz)}
                            aria-label={quiz.published ? `Unpublish ${quiz.title}` : `Publish ${quiz.title}`}
                            title={quiz.published ? "Published — click to unpublish" : "Unpublished — click to publish"}
                          >
                            {quiz.published ? <GreenCheckmark /> : <FaBan className="text-xl text-red-600" />}
                          </button>
                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`Options for ${quiz.title}`}
                              aria-expanded={menuFor === quiz._id}
                              onClick={() => setMenuFor(menuFor === quiz._id ? null : quiz._id)}
                            >
                              <IoEllipsisVertical className="text-xl" />
                            </button>
                            {menuFor === quiz._id && (
                              <div className="absolute right-0 z-10 mt-1 w-36 rounded border bg-white py-1 text-sm shadow">
                                <Link
                                  href={`/courses/${cid}/quizzes/${quiz._id}`}
                                  className="block px-3 py-1.5 text-neutral-900 no-underline hover:bg-neutral-100"
                                >
                                  Edit
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => removeQuiz(quiz)}
                                  className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-neutral-100"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => togglePublish(quiz)}
                                  className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                                >
                                  {quiz.published ? "Unpublish" : "Publish"}
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
