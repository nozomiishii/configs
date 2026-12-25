import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">404</h1>
      <p className="text-fd-muted-foreground">Page not found.</p>
      <Link
        className="rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground"
        params={{ _splat: "", lang: "ja" }}
        to="/$lang/docs/$"
      >
        Open Docs
      </Link>
    </main>
  );
}
