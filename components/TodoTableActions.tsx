'use client'

import { Pen, Trash } from "lucide-react";
import { Button } from "./ui/button";
import TodoFormDialog from "./TodoFormDialog";
import ConfirmDialog from "./ConfirmDialog";
import type { ITodo } from "@/interfaces";

interface TodoTableActionsProps {
  todo: ITodo;
  onDelete: (todo: ITodo) => Promise<boolean>;
}

const TodoTableActions = ({ todo, onDelete }: TodoTableActionsProps) => {
  return (
    <div className="flex items-center justify-end gap-2">
      <TodoFormDialog
        mode="edit"
        todo={todo}
        trigger={
          <Button size="icon" variant="outline" aria-label={`Edit "${todo.title}"`}>
            <Pen size={16} />
          </Button>
        }
      />
      <ConfirmDialog
        title="Delete this task?"
        description={`"${todo.title}" will be permanently deleted. This can't be undone.`}
        onConfirm={() => onDelete(todo)}
        trigger={
          <Button size="icon" variant="destructive" aria-label={`Delete "${todo.title}"`}>
            <Trash size={16} />
          </Button>
        }
      />
    </div>
  );
}

export default TodoTableActions;
