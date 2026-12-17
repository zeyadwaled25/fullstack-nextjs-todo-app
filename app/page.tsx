import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

import TodoDashboard from "@/components/TodoDashboard";
import { listTodos } from "@/lib/todos";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const todos = await listTodos(userId)

  return (
    <main className="container mx-auto min-h-[calc(100vh-4.5rem)] px-4 pb-20 pt-6 sm:px-8 lg:px-20">
      <TodoDashboard todos={todos} />
    </main>
  );
}
