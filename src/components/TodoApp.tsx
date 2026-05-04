import { useMemo, useState } from "react";
import { Moon, Plus, Sparkles, Sun } from "lucide-react";
import { useTodos } from "@/hooks/useTodos";
import { useTheme } from "@/hooks/useTheme";
import { TodoItem } from "./TodoItem";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Filter = "all" | "pending" | "completed";

export function TodoApp() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted, reorder } = useTodos();
  const { theme, toggleTheme } = useTheme();
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "completed") return todos.filter((t) => t.completed);
    if (filter === "pending") return todos.filter((t) => !t.completed);
    return todos;
  }, [todos, filter]);

  const completedCount = todos.filter((t) => t.completed).length;
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      toast.error("Please enter a task first ✨");
      return;
    }
    addTodo(input);
    setInput("");
  };

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "completed", label: "Completed" },
  ];

  return (
    <main className="min-h-screen w-full px-4 py-10 sm:py-16 flex justify-center">
      {/* Decorative blurred orbs */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/30 blur-3xl animate-float" />
        <div
          className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-primary-glow/30 blur-3xl animate-float"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div className="w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl gradient-primary flex items-center justify-center glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold gradient-text leading-tight">
                Lavender
              </h1>
              <p className="text-xs text-muted-foreground">A calm place for your tasks</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="glass rounded-full p-3 hover:scale-110 transition-transform duration-300"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5 text-primary" />
            ) : (
              <Sun className="w-5 h-5 text-primary" />
            )}
          </button>
        </header>

        {/* Add task form */}
        <form onSubmit={handleAdd} className="glass rounded-2xl p-2 flex items-center gap-2 mb-5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What's on your mind today?"
            className="flex-1 bg-transparent outline-none px-4 py-3 placeholder:text-muted-foreground/70"
          />
          <button
            type="submit"
            className="gradient-primary text-primary-foreground rounded-xl px-4 py-3 flex items-center gap-2 font-medium hover:scale-105 active:scale-95 transition-transform glow"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </form>

        {/* Progress */}
        {todos.length > 0 && (
          <div className="mb-5 px-1 animate-fade-in">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
              <span>
                {completedCount} of {todos.length} done
              </span>
              <span className="font-semibold gradient-text">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full gradient-primary transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="glass rounded-2xl p-1.5 flex items-center gap-1 mb-5 w-fit mx-auto">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300",
                filter === f.key
                  ? "gradient-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Todo list */}
        {filtered.length === 0 ? (
          <div className="glass rounded-2xl py-16 text-center animate-scale-in">
            <div className="text-5xl mb-3">🌸</div>
            <p className="text-muted-foreground">
              {todos.length === 0 ? "Your list is empty. Add your first task!" : "Nothing here yet."}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
                onDragStart={setDraggingId}
                onDragOver={(id) => {
                  if (draggingId && draggingId !== id) reorder(draggingId, id);
                }}
                onDragEnd={() => setDraggingId(null)}
                isDragging={draggingId === todo.id}
              />
            ))}
          </ul>
        )}

        {/* Footer */}
        {completedCount > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={clearCompleted}
              className="text-sm text-muted-foreground hover:text-destructive transition-colors"
            >
              Clear completed ({completedCount})
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
