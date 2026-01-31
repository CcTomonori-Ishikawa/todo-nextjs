"use client";

import { useState, useEffect } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("todos-nextjs");
    if (stored) {
      setTodos(JSON.parse(stored));
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("todos-nextjs", JSON.stringify(todos));
    }
  }, [todos, mounted]);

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
          className="flex-1 px-4 py-3 rounded-lg bg-zinc-800 text-white placeholder-zinc-500 border border-zinc-700 focus:outline-none focus:border-pink-500 transition-colors"
        />
        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-pink-600 text-white font-medium hover:bg-pink-500 transition-colors"
        >
          追加
        </button>
      </form>

      <ul className="space-y-3">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 p-4 rounded-lg bg-zinc-800 border border-zinc-700 animate-in slide-in-from-top-2"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              className="w-5 h-5 rounded accent-pink-500 cursor-pointer"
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
              className="px-3 py-1 rounded text-zinc-400 hover:bg-pink-600 hover:text-white transition-colors"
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
