import TodoList from "./components/TodoList";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 py-16 px-4">
      <main className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100 text-center mb-2">
          My Tasks
        </h1>
        <p className="text-sm text-zinc-500 text-center mb-10">
          Manage your tasks efficiently
        </p>
        <TodoList />
      </main>
    </div>
  );
}
