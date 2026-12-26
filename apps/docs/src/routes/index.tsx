import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({
      params: { _splat: "", lang: "ja" },
      to: "/$lang/docs/$",
    });
  },
});
