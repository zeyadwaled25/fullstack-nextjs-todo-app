import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center p-5">
      <div className="text-center">
        <p className="text-6xl font-bold text-muted-foreground">404</p>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <Button asChild className="mt-6">
          <Link href="/">Back to my todos</Link>
        </Button>
      </div>
    </main>
  );
}
