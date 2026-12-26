import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { isValidLocale } from "@/lib/i18n";

export const Route = createFileRoute("/$lang/")({
  beforeLoad: ({ params }) => {
    if (!isValidLocale(params.lang)) {
      throw notFound();
    }

    throw redirect({
      params: { _splat: "", lang: params.lang },
      to: "/$lang/docs/$",
    });
  },
});
