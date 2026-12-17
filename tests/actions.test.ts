import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, todosMock, revalidatePathMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  todosMock: {
    createTodo: vi.fn(),
    updateTodo: vi.fn(),
    setTodoCompleted: vi.fn(),
    deleteTodo: vi.fn(),
    deleteCompletedTodos: vi.fn(),
  },
}));
vi.mock("@clerk/nextjs/server", () => ({ auth: authMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/lib/todos", () => todosMock);

import {
  clearCompletedTodosAction,
  createTodoAction,
  deleteTodoAction,
  setTodoCompletedAction,
  updateTodoAction,
} from "@/actions/todo.actions";

const signedInAs = (userId: string | null) => authMock.mockResolvedValue({ userId });
const validTodo = { title: "Write tests", body: "", completed: false };

describe("server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("reject every mutation when signed out, without touching the DB", async () => {
    signedInAs(null);
    const results = await Promise.all([
      createTodoAction(validTodo),
      updateTodoAction("todo_1", validTodo),
      setTodoCompletedAction("todo_1", true),
      deleteTodoAction("todo_1"),
      clearCompletedTodosAction(),
    ]);
    for (const r of results) expect(r).toEqual({ ok: false, error: "You must be signed in." });
    for (const fn of Object.values(todosMock)) expect(fn).not.toHaveBeenCalled();
  });

  it("uses the session user id, ignoring any userId sent by the client", async () => {
    signedInAs("user_session");
    todosMock.createTodo.mockResolvedValue({});
    const result = await createTodoAction({ ...validTodo, userId: "user_attacker" });
    expect(result).toEqual({ ok: true });
    expect(todosMock.createTodo).toHaveBeenCalledWith("user_session", validTodo);
    expect(revalidatePathMock).toHaveBeenCalledWith("/");
  });

  it("validates input on the server", async () => {
    signedInAs("user_a");
    const result = await createTodoAction({ title: "", completed: false });
    expect(result.ok).toBe(false);
    expect(todosMock.createTodo).not.toHaveBeenCalled();

    expect((await setTodoCompletedAction("todo_1", "true")).ok).toBe(false);
    expect((await deleteTodoAction(123)).ok).toBe(false);
    expect(todosMock.setTodoCompleted).not.toHaveBeenCalled();
    expect(todosMock.deleteTodo).not.toHaveBeenCalled();
  });

  it("returns 'not found' when the todo isn't owned by the user", async () => {
    signedInAs("user_b");
    todosMock.deleteTodo.mockResolvedValue(false);
    todosMock.updateTodo.mockResolvedValue(false);
    expect(await deleteTodoAction("todo_of_user_a")).toEqual({ ok: false, error: "Todo not found." });
    expect(await updateTodoAction("todo_of_user_a", validTodo)).toEqual({ ok: false, error: "Todo not found." });
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it("sets the exact completed value requested (no read-then-flip race)", async () => {
    signedInAs("user_a");
    todosMock.setTodoCompleted.mockResolvedValue(true);
    await setTodoCompletedAction("todo_1", true);
    expect(todosMock.setTodoCompleted).toHaveBeenCalledWith("user_a", "todo_1", true);
  });

  it("returns a friendly error instead of throwing when the DB fails", async () => {
    signedInAs("user_a");
    todosMock.createTodo.mockRejectedValue(new Error("connection refused"));
    expect(await createTodoAction(validTodo)).toEqual({
      ok: false,
      error: "Could not create the todo. Please try again.",
    });
  });
});
