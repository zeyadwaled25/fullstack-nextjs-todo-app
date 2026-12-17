'use client'

import { useMemo, useOptimistic, useState, useTransition } from "react";
import { CheckCircle2, ListTodo, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import type { ITodo, TodoFilter } from "@/interfaces";
import {
  clearCompletedTodosAction,
  deleteTodoAction,
  setTodoCompletedAction,
} from "@/actions/todo.actions";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import TodosTable from "./TodosTable";
import TodoFormDialog from "./TodoFormDialog";
import ConfirmDialog from "./ConfirmDialog";
import { cn } from "@/lib/utils";

type OptimisticAction =
  | { type: "toggle"; id: string; completed: boolean }
  | { type: "delete"; id: string }
  | { type: "clear-completed" };

function reducer(state: ITodo[], action: OptimisticAction): ITodo[] {
  switch (action.type) {
    case "toggle":
      return state.map((t) => (t.id === action.id ? { ...t, completed: action.completed } : t));
    case "delete":
      return state.filter((t) => t.id !== action.id);
    case "clear-completed":
      return state.filter((t) => !t.completed);
  }
}

const FILTERS: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export default function TodoDashboard({ todos }: { todos: ITodo[] }) {
  // Optimistic UI: changes show instantly, and React rolls them back
  // automatically if the server action fails.
  const [optimisticTodos, applyOptimistic] = useOptimistic(todos, reducer);
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const total = optimisticTodos.length;
    const completed = optimisticTodos.filter((t) => t.completed).length;
    return { total, completed, active: total - completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [optimisticTodos]);

  const visibleTodos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return optimisticTodos.filter((t) => {
      if (filter === "active" && t.completed) return false;
      if (filter === "completed" && !t.completed) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || (t.body ?? "").toLowerCase().includes(q);
    });
  }, [optimisticTodos, filter, query]);

  const handleToggle = (todo: ITodo) => {
    const completed = !todo.completed;
    startTransition(async () => {
      applyOptimistic({ type: "toggle", id: todo.id, completed });
      const result = await setTodoCompletedAction(todo.id, completed);
      if (!result.ok) toast.error(result.error);
    });
  };

  const handleDelete = (todo: ITodo) =>
    new Promise<boolean>((resolve) => {
      startTransition(async () => {
        applyOptimistic({ type: "delete", id: todo.id });
        const result = await deleteTodoAction(todo.id);
        if (result.ok) toast.success("Todo deleted");
        else toast.error(result.error);
        resolve(result.ok);
      });
    });

  const handleClearCompleted = () =>
    new Promise<boolean>((resolve) => {
      startTransition(async () => {
        applyOptimistic({ type: "clear-completed" });
        const result = await clearCompletedTodosAction();
        if (result.ok) toast.success(`Cleared ${result.count ?? 0} completed ${result.count === 1 ? "task" : "tasks"}`);
        else toast.error(result.error);
        resolve(result.ok);
      });
    });

  const addButton = (
    <Button className="shadow-md transition-shadow hover:shadow-lg">
      <Plus size={16} />
      Add Todo
    </Button>
  );

  if (optimisticTodos.length === 0) {
    return (
      <div className="flex animate-fade-in flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted">
          <ListTodo className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mb-2 text-xl font-semibold">No todos yet</h2>
        <p className="mb-6 max-w-md text-muted-foreground">
          Get started by creating your first task.
        </p>
        <TodoFormDialog mode="create" trigger={addButton} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Task statistics">
        <StatCard label="Total tasks" value={stats.total} icon={<ListTodo className="h-5 w-5" />} />
        <StatCard label="Active" value={stats.active} icon={<span className="h-2.5 w-2.5 rounded-full bg-amber-500" />} />
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Completed</span>
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </div>
          <p className="mt-1 text-2xl font-bold">
            {stats.completed} <span className="text-sm font-normal text-muted-foreground">({stats.percent}%)</span>
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={stats.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Completion">
            <div className="h-full rounded-full bg-green-500 transition-all duration-500" style={{ width: `${stats.percent}%` }} />
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tasks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              aria-label="Search tasks"
            />
          </div>
          <div className="inline-flex rounded-lg border bg-muted/40 p-1" role="group" aria-label="Filter tasks">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={filter === f.value}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  filter === f.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {stats.completed > 0 && (
            <ConfirmDialog
              title="Clear completed tasks?"
              description={`${stats.completed} completed ${stats.completed === 1 ? "task" : "tasks"} will be permanently deleted.`}
              confirmLabel="Clear"
              onConfirm={handleClearCompleted}
              trigger={
                <Button variant="outline">
                  <Trash2 size={16} />
                  Clear completed
                </Button>
              }
            />
          )}
          <TodoFormDialog mode="create" trigger={addButton} />
        </div>
      </section>

      {visibleTodos.length > 0 ? (
        <TodosTable todos={visibleTodos} onToggle={handleToggle} onDelete={handleDelete} />
      ) : (
        <div className="mt-5 flex flex-col items-center rounded-lg border border-dashed px-4 py-12 text-center">
          <p className="font-medium">No tasks match</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search or filter.</p>
          <Button
            variant="ghost"
            className="mt-3"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            <X size={16} />
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
