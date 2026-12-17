// Optional: seed a few demo todos for one user.
// Usage:  SEED_USER_ID=user_xxx npm run db:seed
// (find your Clerk user id in the Clerk dashboard → Users)
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const userId = process.env.SEED_USER_ID;
if (!userId) {
  console.error("Set SEED_USER_ID to the Clerk user id that should own the demo todos.");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const demoTodos = [
  { title: "Set up the Neon database", body: "Create a free project and copy the connection string", completed: true },
  { title: "Connect Clerk", body: "Add the publishable and secret keys to .env", completed: true },
  { title: "Deploy to Vercel", body: "Add the environment variables in the Vercel dashboard", completed: false },
  { title: "Invite a friend to try the app", body: null, completed: false },
];

async function main() {
  const { count } = await prisma.todo.createMany({
    data: demoTodos.map((t) => ({ ...t, user_id: userId! })),
  });
  console.log(`Seeded ${count} todos for ${userId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
