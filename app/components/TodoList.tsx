"use client";

import { useState, useEffect, useSyncExternalStore, useCallback } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = "todos-nextjs";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): string {
  return localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function getServerSnapshot(): string {
  return "[]";
}

export default function TodoList() {
  const todosRaw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const todos: Todo[] = JSON.parse(todosRaw);
  const [input, setInput] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const setTodos = useCallback((next: Todo[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  }, []);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  if (!mounted) {
    return <div className="w-full max-w-md mx-auto p-4">Loading...</div>;
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={addTodo} className="flex gap-2 mb-6">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="タスクを入力..."
          className="flex-1 px-4 py-3 rounded-lg bg-zinc-800/50 text-white placeholder-zinc-500 border border-zinc-700/50 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500/30 transition-all"
        />
        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-slate-600 text-white font-medium hover:bg-slate-500 transition-colors"
        >
          追加
        </button>
      </form>

      <ul className="space-y-3">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 animate-in"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              className="w-5 h-5 rounded accent-slate-500 cursor-pointer"
            />
            <span
              className={`flex-1 ${
                todo.completed ? "line-through text-zinc-500" : "text-white"
              }`}
            >
              {todo.text}
            </span>
            <button
              onClick={() => deleteTodo(todo.id)}
              className="px-3 py-1 rounded text-zinc-500 hover:bg-red-900/30 hover:text-red-400 transition-colors"
            >
              削除
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="text-center text-zinc-500 mt-8">タスクがありません</p>
      )}
    </div>
  );
}
