import "server-only";

import { prisma } from "@/lib/prisma";
import type { TodoFormValues } from "@/schema";

// Data-access layer. Every query is scoped by `userId`, so a user can only
// ever read or change their own todos — even if they send someone else's id.

export function listTodos(userId: string) {
  return prisma.todo.findMany({
    where: { user_id: userId },
    orderBy: { createdAt: "desc" },
  });
}

export function createTodo(userId: string, data: TodoFormValues) {
  return prisma.todo.create({
    data: {
      title: data.title,
      body: data.body || null,
      completed: data.completed,
      user_id: userId,
    },
  });
}

/** Returns true if a todo owned by `userId` was updated. */
export async function updateTodo(userId: string, id: string, data: TodoFormValues) {
  const { count } = await prisma.todo.updateMany({
    where: { id, user_id: userId },
    data: {
      title: data.title,
      body: data.body || null,
      completed: data.completed,
    },
  });
  return count > 0;
}

/** Returns true if a todo owned by `userId` was updated. */
export async function setTodoCompleted(userId: string, id: string, completed: boolean) {
  const { count } = await prisma.todo.updateMany({
    where: { id, user_id: userId },
    data: { completed },
  });
  return count > 0;
}

/** Returns true if a todo owned by `userId` was deleted. */
export async function deleteTodo(userId: string, id: string) {
  const { count } = await prisma.todo.deleteMany({
    where: { id, user_id: userId },
  });
  return count > 0;
}

/** Returns how many completed todos were deleted. */
export async function deleteCompletedTodos(userId: string) {
  const { count } = await prisma.todo.deleteMany({
    where: { user_id: userId, completed: true },
  });
  return count;
}
