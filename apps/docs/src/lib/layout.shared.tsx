import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "@/lib/i18n";

/**
Builds shared layout options for Fumadocs home and docs layouts.

@param locale - Active locale code (`ja` or `en`).

@returns Shared layout properties including navigation and GitHub URL.
*/
export function baseOptions(locale: string = i18n.defaultLanguage): BaseLayoutProps {
  return {
    githubUrl: "https://github.com/nozomiishii/config",
    nav: {
      title: "@nozomiishii/config",
      url: `/${locale}`,
    },
  };
}
