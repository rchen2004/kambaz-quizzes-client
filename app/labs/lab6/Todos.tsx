"use client";

import { useState } from "react";
import axios from "axios";

const TODOS_API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6/todos`;

type Todo = { _id: string; title: string; completed: boolean };

export default function Todos() {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [title, setTitle] = useState("New todo");

  const findAll = async () => setTodos((await axios.get(TODOS_API)).data);
  const findCompleted = async () => setTodos((await axios.get(`${TODOS_API}?completed=true`)).data);
  const findById = async (id: string) => setTodos([(await axios.get(`${TODOS_API}/${id}`)).data]);

  const create = async () => {
    const created: Todo = (await axios.post(TODOS_API, { title, completed: false })).data;
    setTodos([...(todos ?? []), created]);
  };

  const toggle = async (todo: Todo) => {
    await axios.put(`${TODOS_API}/${todo._id}`, { completed: !todo.completed });
    setTodos((todos ?? []).map((t) => (t._id === todo._id ? { ...t, completed: !t.completed } : t)));
  };

  const remove = async (id: string) => {
    await axios.delete(`${TODOS_API}/${id}`);
    setTodos((todos ?? []).filter((t) => t._id !== id));
  };

  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex gap-2">
        <button type="button" id="wd-find-all-todos" onClick={() => void findAll()} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
          Find all
        </button>
        <button type="button" id="wd-find-completed-todos" onClick={() => void findCompleted()} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
          Find completed
        </button>
        <button type="button" id="wd-create-todo" onClick={() => void create()} className="rounded bg-green-600 px-3 py-1.5 text-sm text-white">
          Create
        </button>
      </div>
      <input
        id="wd-todo-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mb-3 rounded border border-neutral-300 px-2 py-0.5 text-sm"
      />
      {todos && (
        <>
          <p className="text-sm text-neutral-600">
            Retrieved {todos.length} todo{todos.length === 1 ? "" : "s"}
          </p>
          <ul className="m-0 list-none p-0">
            {todos.map((todo) => (
              <li key={todo._id} className="mb-1 flex items-center gap-2 rounded border border-neutral-200 px-3 py-1.5">
                <input type="checkbox" checked={todo.completed} onChange={() => void toggle(todo)} />
                <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
                <button type="button" onClick={() => void findById(todo._id)} className="rounded border bg-neutral-100 px-2 py-0.5 text-xs">
                  By id
                </button>
                <button type="button" onClick={() => void remove(todo._id)} className="rounded bg-red-600 px-2 py-0.5 text-xs text-white">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <hr />
    </div>
  );
}
