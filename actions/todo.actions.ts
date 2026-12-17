'use server'

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  createTodo,
  deleteCompletedTodos,
  deleteTodo,
  setTodoCompleted,
  updateTodo,
} from "@/lib/todos";
import { todoFormSchema, todoIdSchema } from "@/schema";

// Server Actions are public HTTP endpoints: anyone can call them with any
// arguments. So the user id ALWAYS comes from the Clerk session (never from
// the client), and every input is validated again on the server.

export type ActionResult = { ok: true } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });

async function requireUserId() {
  const { userId } = await auth();
  return userId;
}

export const createTodoAction = async (input: unknown): Promise<ActionResult> => {
  const userId = await requireUserId();
  if (!userId) return fail("You must be signed in.");

  const parsed = todoFormSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid todo.");

  try {
    await createTodo(userId, parsed.data);
  } catch (error) {
    console.error("createTodoAction failed:", error);
    return fail("Could not create the todo. Please try again.");
  }

  revalidatePath("/");
  return { ok: true };
}

export const updateTodoAction = async (id: unknown, input: unknown): Promise<ActionResult> => {
  const userId = await requireUserId();
  if (!userId) return fail("You must be signed in.");

  const parsedId = todoIdSchema.safeParse(id);
  const parsed = todoFormSchema.safeParse(input);
  if (!parsedId.success) return fail("Invalid todo id.");
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid todo.");

  try {
    const updated = await updateTodo(userId, parsedId.data, parsed.data);
    if (!updated) return fail("Todo not found.");
  } catch (error) {
    console.error("updateTodoAction failed:", error);
    return fail("Could not save the todo. Please try again.");
  }

  revalidatePath("/");
  return { ok: true };
}

export const setTodoCompletedAction = async (id: unknown, completed: unknown): Promise<ActionResult> => {
  const userId = await requireUserId();
  if (!userId) return fail("You must be signed in.");

  const parsedId = todoIdSchema.safeParse(id);
  const parsedCompleted = z.boolean().safeParse(completed);
  if (!parsedId.success || !parsedCompleted.success) return fail("Invalid request.");

  try {
    const updated = await setTodoCompleted(userId, parsedId.data, parsedCompleted.data);
    if (!updated) return fail("Todo not found.");
  } catch (error) {
    console.error("setTodoCompletedAction failed:", error);
    return fail("Could not update the todo. Please try again.");
  }

  revalidatePath("/");
  return { ok: true };
}

export const deleteTodoAction = async (id: unknown): Promise<ActionResult> => {
  const userId = await requireUserId();
  if (!userId) return fail("You must be signed in.");

  const parsedId = todoIdSchema.safeParse(id);
  if (!parsedId.success) return fail("Invalid todo id.");

  try {
    const deleted = await deleteTodo(userId, parsedId.data);
    if (!deleted) return fail("Todo not found.");
  } catch (error) {
    console.error("deleteTodoAction failed:", error);
    return fail("Could not delete the todo. Please try again.");
  }

  revalidatePath("/");
  return { ok: true };
}

export const clearCompletedTodosAction = async (): Promise<ActionResult & { count?: number }> => {
  const userId = await requireUserId();
  if (!userId) return fail("You must be signed in.");

  try {
    const count = await deleteCompletedTodos(userId);
    revalidatePath("/");
    return { ok: true, count };
  } catch (error) {
    console.error("clearCompletedTodosAction failed:", error);
    return fail("Could not clear completed todos. Please try again.");
  }
}
