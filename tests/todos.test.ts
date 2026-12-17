import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  todo: {
    findMany: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  },
}));
vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

import {
  createTodo,
  deleteCompletedTodos,
  deleteTodo,
  listTodos,
  setTodoCompleted,
  updateTodo,
} from "@/lib/todos";

describe("lib/todos — every query is scoped to the owner", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists only the user's todos, newest first", async () => {
    prismaMock.todo.findMany.mockResolvedValue([]);
    await listTodos("user_a");
    expect(prismaMock.todo.findMany).toHaveBeenCalledWith({
      where: { user_id: "user_a" },
      orderBy: { createdAt: "desc" },
    });
  });

  it("creates with the server-side user id and stores empty body as null", async () => {
    await createTodo("user_a", { title: "t", body: "", completed: false });
    expect(prismaMock.todo.create).toHaveBeenCalledWith({
      data: { title: "t", body: null, completed: false, user_id: "user_a" },
    });
  });

  it("update/toggle/delete filter by id AND user_id", async () => {
    prismaMock.todo.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.todo.deleteMany.mockResolvedValue({ count: 1 });

    await updateTodo("user_a", "todo_1", { title: "t", body: "b", completed: true });
    await setTodoCompleted("user_a", "todo_1", true);
    await deleteTodo("user_a", "todo_1");

    for (const call of [...prismaMock.todo.updateMany.mock.calls, ...prismaMock.todo.deleteMany.mock.calls]) {
      expect(call[0].where).toEqual({ id: "todo_1", user_id: "user_a" });
    }
  });

  it("reports false when the todo belongs to someone else (0 rows matched)", async () => {
    prismaMock.todo.updateMany.mockResolvedValue({ count: 0 });
    prismaMock.todo.deleteMany.mockResolvedValue({ count: 0 });
    expect(await setTodoCompleted("user_b", "todo_1", true)).toBe(false);
    expect(await deleteTodo("user_b", "todo_1")).toBe(false);
  });

  it("clears only the user's completed todos", async () => {
    prismaMock.todo.deleteMany.mockResolvedValue({ count: 3 });
    expect(await deleteCompletedTodos("user_a")).toBe(3);
    expect(prismaMock.todo.deleteMany).toHaveBeenCalledWith({ where: { user_id: "user_a", completed: true } });
  });
});
