'use client';

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { createTodoAction, updateTodoAction } from "@/actions/todo.actions";
import { BODY_MAX, defaultValues, todoFormSchema, TITLE_MAX, type TodoFormValues } from "@/schema";
import type { ITodo } from "@/interfaces";
import Spinner from "./Spinner";

type TodoFormDialogProps =
  | { mode: "create"; trigger: ReactNode; todo?: never }
  | { mode: "edit"; trigger: ReactNode; todo: ITodo };

const toFormValues = (todo?: ITodo): TodoFormValues =>
  todo
    ? { title: todo.title, body: todo.body ?? "", completed: todo.completed }
    : defaultValues;

// One dialog for both "create" and "edit" (they used to be two copy-pasted files).
export default function TodoFormDialog({ mode, trigger, todo }: TodoFormDialogProps) {
  const [open, setOpen] = useState(false);
  const isEdit = mode === "edit";

  const form = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: toFormValues(todo),
    mode: "onChange",
  });
  const { isSubmitting } = form.formState;
  const bodyLength = form.watch("body")?.length ?? 0;

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    // Always start from fresh values when the dialog opens.
    if (next) form.reset(toFormValues(todo));
    setOpen(next);
  };

  const onSubmit = async (values: TodoFormValues) => {
    const result = isEdit && todo
      ? await updateTodoAction(todo.id, values)
      : await createTodoAction(values);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(isEdit ? "Todo updated" : "Todo created");
    form.reset(isEdit ? values : defaultValues);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit task" : "Create a new task"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the details of this task." : "Add a task to your list."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="What needs to be done?"
                      className="h-11"
                      maxLength={TITLE_MAX}
                      autoFocus
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add more details about this task..."
                      className="h-24 resize-none"
                      maxLength={BODY_MAX}
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription className="flex justify-between text-xs">
                    <span>Optional</span>
                    <span>{bodyLength}/{BODY_MAX}</span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="completed"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                    </FormControl>
                    <FormLabel className="cursor-pointer">Mark as completed</FormLabel>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                {isSubmitting ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save" : "Create"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
