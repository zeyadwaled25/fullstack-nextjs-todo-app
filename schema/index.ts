import { z } from "zod"

export const TITLE_MAX = 100
export const BODY_MAX = 500

// Shared by the client forms (react-hook-form) AND the server actions,
// so the same rules are enforced on both sides.
export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required." })
    .max(TITLE_MAX, { message: `Title must not be longer than ${TITLE_MAX} characters.` }),
  body: z
    .string()
    .trim()
    .max(BODY_MAX, { message: `Description must not be longer than ${BODY_MAX} characters.` })
    .optional(),
  completed: z.boolean(),
})

export type TodoFormValues = z.infer<typeof todoFormSchema>

export const todoIdSchema = z.string().min(1).max(64)

export const defaultValues: TodoFormValues = {
  title: "",
  body: "",
  completed: false,
}
