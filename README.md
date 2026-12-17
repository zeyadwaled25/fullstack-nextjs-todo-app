<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=32&duration=3000&pause=1000&color=000000&center=true&vCenter=true&width=700&lines=%E2%9C%85+Fullstack+Next.js+Todo+App;Manage+tasks+beautifully+%F0%9F%9A%80;Next.js+15+%7C+TypeScript+%7C+PostgreSQL;Clerk+Auth+%7C+Dark+%26+Light+Mode" alt="Typing SVG" />

<br/>

**🔗 Live demo:** [fullstack-nextjs-todo-app-25.vercel.app](https://fullstack-nextjs-todo-app-25.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/Postgres-Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)

</div>

---

## 📖 About

**Fullstack Next.js Todo App** is a task manager built with **Next.js 15 App Router**, **Server Actions**, **PostgreSQL (Neon) + Prisma ORM**, and **Clerk Authentication**, with optimistic UI updates and full dark-mode support.

Everything it runs on has a **permanent free plan** — no trial that expires and no database that has to be manually "resumed":

| Service | Free plan | Why it doesn't "stop" |
|---|---|---|
| **Neon** (Postgres) | 100 compute-hours / month per project + free storage, no credit card | Compute sleeps after 5 min idle and **wakes automatically** on the next request (≈ a few hundred ms) |
| **Clerk** (Auth) | 50,000 monthly retained users | Free forever, no credit card |
| **Vercel** (Hosting) | Hobby plan | Free forever for personal projects |

> **Why the switch from MongoDB Atlas?** Atlas *pauses* free clusters after a period with no connections, and a paused cluster stays offline until someone resumes it by hand in the Atlas dashboard. For a portfolio project with occasional visitors, that meant the app eventually broke on its own. Neon's free tier scales to zero instead of pausing, so the app keeps working no matter how long it sits idle.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Sign-up / sign-in via [Clerk](https://clerk.com/) — all routes protected by middleware |
| 🛡️ **Per-user data isolation** | Every query is scoped to the signed-in user on the server; user ids never come from the client |
| ➕ **Create / ✏️ Edit / 🗑️ Delete** | One shared form dialog for create & edit, delete with a confirmation dialog |
| ✅ **Optimistic toggle** | Mark tasks done instantly (React `useOptimistic`), automatically rolled back if the server fails |
| 📊 **Stats** | Total / active / completed counts with a progress bar |
| 🔎 **Search & filters** | Search title + description, filter All / Active / Completed |
| 🧹 **Clear completed** | Delete all finished tasks in one click (with confirmation) |
| 🔔 **Toasts** | Success / error feedback via [Sonner](https://sonner.emilkowal.ski/) |
| 📋 **Validation on both sides** | The same Zod schema validates the form *and* every Server Action |
| ⏳ **Loading & error states** | Skeleton loading screen, friendly error boundary, 404 page |
| 📱 **Responsive & accessible** | Columns collapse on small screens; keyboard-accessible toggles with ARIA labels |
| 🌓 **Dark / Light mode** | System-aware theme with manual override |

---

## 🗂️ Project Structure

```
fullstack-nextjs-todo-app/
├── app/
│   ├── layout.tsx            # ClerkProvider + ThemeProvider + Toaster + self-hosted Geist font
│   ├── page.tsx              # Home – loads the user's todos on the server
│   ├── loading.tsx           # Skeleton while todos load
│   ├── error.tsx             # Route error boundary
│   ├── global-error.tsx      # Root-layout error boundary
│   ├── not-found.tsx         # 404 page
│   ├── sign-in/ · sign-up/   # Clerk pages
├── actions/
│   └── todo.actions.ts       # Server Actions: auth check + Zod validation + data layer
├── lib/
│   ├── prisma.ts             # Prisma client (Rust-free engine + pg driver adapter)
│   ├── todos.ts              # Data-access layer — every query scoped by userId
│   └── utils.ts
├── components/
│   ├── TodoDashboard.tsx     # Stats, search, filters, optimistic state
│   ├── TodosTable.tsx        # Table of tasks
│   ├── TodoFormDialog.tsx    # Create / edit dialog (shared)
│   ├── TodoTableActions.tsx  # Edit + delete buttons per row
│   ├── ConfirmDialog.tsx     # Reusable confirmation dialog
│   ├── Navbar.tsx · ModeToggle.tsx · Spinner.tsx
│   └── ui/                   # Shadcn UI components
├── schema/index.ts           # Zod schema shared by client & server
├── prisma/
│   ├── schema.prisma         # PostgreSQL Todo model
│   ├── migrations/           # SQL migrations (applied on every deploy)
│   └── seed.ts               # Optional demo data
├── tests/                    # Vitest unit tests (actions, data layer, schema)
├── .github/workflows/ci.yml  # Lint + typecheck + tests on every push / PR
└── middleware.ts             # Clerk route protection
```

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart TD
    Browser["🌐 Browser"]
    Middleware["🔒 Middleware (Clerk)"]
    Page["🏠 app/page.tsx (Server Component)"]
    Dashboard["📋 TodoDashboard (optimistic UI)"]
    Actions["⚡ Server Actions<br/>auth() + Zod validation"]
    Repo["🗃️ lib/todos.ts<br/>queries scoped by userId"]
    Prisma["🔷 Prisma (pg adapter)"]
    Neon["🐘 Neon Postgres"]

    Browser --> Middleware
    Middleware -->|"signed in"| Page
    Middleware -->|"signed out"| SignIn["🔐 /sign-in"]
    Page -->|"listTodos(userId)"| Repo
    Page --> Dashboard
    Dashboard -->|"create / edit / toggle / delete"| Actions
    Actions --> Repo --> Prisma --> Neon
    Actions -->|"revalidatePath('/')"| Page
```

---

## 🗄️ Database Schema

```prisma
model Todo {
  id        String   @id @default(cuid())
  title     String   @db.VarChar(100)
  body      String?  @db.VarChar(500)
  completed Boolean  @default(false)
  user_id   String                       // Clerk user id
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([user_id, createdAt(sort: Desc)])
}
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20
- A free **Neon** account — [neon.com](https://neon.com/)
- A free **Clerk** account — [clerk.com](https://clerk.com/)

### Local setup

```bash
git clone https://github.com/zeyadwaled25/fullstack-nextjs-todo-app.git
cd fullstack-nextjs-todo-app
npm install

cp .env.example .env        # then fill in the values (see below)
npm run db:deploy           # create the tables in your Neon database
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 🔑 Environment variables

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Neon dashboard → **Connect** → *Pooled connection* (host contains `-pooler`) |
| `DATABASE_URL_UNPOOLED` | Neon dashboard → **Connect** → turn *Connection pooling* off |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk dashboard → **API Keys** |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` etc. | Keep the values from `.env.example` |

---

## ☁️ Deploying to Vercel

1. Import the repo in Vercel (or keep the existing project).
2. **Storage → Create Database → Neon** and connect it to the project. This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` automatically.
   *(Alternatively create the database on neon.com and paste both variables under **Settings → Environment Variables**.)*
3. Add the Clerk variables from `.env.example` under **Settings → Environment Variables**.
4. Delete the old MongoDB `DATABASE_URL` if it's still there.
5. Redeploy. The build runs `prisma migrate deploy`, so the tables are created automatically.

---

## 🛠️ Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | `prisma generate` → `prisma migrate deploy` → `next build` |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check |
| `npm test` | Vitest unit tests |
| `npm run db:migrate` | Create a new migration after editing `schema.prisma` |
| `npm run db:deploy` | Apply pending migrations |
| `npm run db:studio` | Open Prisma Studio |
| `SEED_USER_ID=user_xxx npm run db:seed` | Add demo todos for a Clerk user |

---

## 🧰 Tech Stack

| Category | Technology |
|---|---|
| **Framework** | [Next.js 15](https://nextjs.org/) — App Router, Server Actions |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + [tw-animate-css](https://github.com/joe-bell/tw-animate-css) |
| **UI Components** | [Shadcn UI](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) + [Sonner](https://sonner.emilkowal.ski/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Fonts** | [Geist](https://vercel.com/font) (self-hosted via the `geist` package) |
| **Authentication** | [Clerk](https://clerk.com/) |
| **Database** | [Neon](https://neon.com/) — serverless PostgreSQL |
| **ORM** | [Prisma 6](https://www.prisma.io/) (Rust-free client + `pg` adapter) |
| **Forms** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) |
| **Testing / CI** | [Vitest](https://vitest.dev/) + GitHub Actions |
| **Theme** | [next-themes](https://github.com/pacocoursey/next-themes) |
