import TodoList from "./components/TodoList";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-900 py-12 px-4">
      <main className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-light text-white text-center mb-10">
          TODO
        </h1>
        <TodoList />
      </main>
    </div>
  );
}
