import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { isValidLocale } from "@/lib/i18n";
import { baseOptions } from "@/lib/layout.shared";

export const Route = createFileRoute("/$lang/")({
  beforeLoad: ({ params }) => {
    if (!isValidLocale(params.lang)) {
      throw notFound();
    }
  },
  component: Home,
});

function Home() {
  const { lang } = Route.useParams();
  const isEnglish = lang === "en";

  return (
    <HomeLayout {...baseOptions(lang)}>
      <div className="my-auto flex flex-col items-center gap-4 p-8 text-center">
        <h1 className="text-3xl font-semibold">@nozomiishii/config</h1>
        <p className="max-w-xl text-fd-muted-foreground">
          {isEnglish
            ? "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package."
            : "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"}
        </p>
        <Link
          className="rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground"
          params={{
            _splat: "",
            lang,
          }}
          to="/$lang/docs/$"
        >
          {isEnglish ? "Open Docs" : "ドキュメントを見る"}
        </Link>
      </div>
    </HomeLayout>
  );
}
