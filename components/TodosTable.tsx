'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ITodo } from "@/interfaces"
import TodoTableActions from "./TodoTableActions";
import { CheckCircle2, Circle } from "lucide-react";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";

interface TodosTableProps {
  todos: ITodo[];
  onToggle: (todo: ITodo) => void;
  onDelete: (todo: ITodo) => Promise<boolean>;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function TodosTable({ todos, onToggle, onDelete }: TodosTableProps) {
  return (
    <div className="mt-5 overflow-hidden rounded-lg border bg-card shadow-sm">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12"><span className="sr-only">Done</span></TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="hidden md:table-cell">Description</TableHead>
            <TableHead className="hidden w-32 sm:table-cell">Status</TableHead>
            <TableHead className="hidden w-32 lg:table-cell">Created</TableHead>
            <TableHead className="w-28 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {todos.map((todo) => (
            <TableRow
              key={todo.id}
              className={cn(
                "group animate-slide-up transition-colors hover:bg-muted/50",
                todo.completed && "opacity-75"
              )}
            >
              <TableCell className="w-12">
                <button
                  type="button"
                  onClick={() => onToggle(todo)}
                  aria-pressed={todo.completed}
                  aria-label={todo.completed ? `Mark "${todo.title}" as not done` : `Mark "${todo.title}" as done`}
                  className="flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {todo.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
                  )}
                </button>
              </TableCell>
              <TableCell className="font-medium">
                <div
                  className={cn("cursor-pointer truncate", todo.completed && "text-muted-foreground line-through")}
                  title={todo.title}
                  onClick={() => onToggle(todo)}
                >
                  {todo.title}
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <div
                  className={cn("truncate text-sm text-muted-foreground", todo.completed && "line-through")}
                  title={todo.body || undefined}
                >
                  {todo.body || <span className="italic opacity-60">No description</span>}
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {todo.completed ? (
                  <Badge variant="default">Completed</Badge>
                ) : (
                  <Badge variant="secondary">Active</Badge>
                )}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                <time dateTime={new Date(todo.createdAt).toISOString()}>
                  {dateFormatter.format(new Date(todo.createdAt))}
                </time>
              </TableCell>
              <TableCell>
                <TodoTableActions todo={todo} onDelete={onDelete} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={6} className="text-sm text-muted-foreground">
              Showing {todos.length} {todos.length === 1 ? "task" : "tasks"}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
