---
title: "Storybook & Vitest"
description: "Subpath exports, design rationale, and bundled reusable workflows for Storybook, Vitest browser VRT, and automated accessibility checks."
tags:
  - storybook
  - vitest
  - vrt
  - a11y
  - github-actions
---

Base configurations for Storybook, Vitest browser VRT, and automated accessibility checks are exported as subpaths of `@nozomiishii/config`, alongside bundled GitHub Actions reusable workflows.

## Exported Configs (Subpaths)

Rather than hiding configuration behind custom wrappers, consumers spread and extend these exports with the official APIs (`defineMain`, `definePreview`, `mergeConfig`), matching ESLint and oxfmt.

| Subpath | Target | Main Contents |
| --- | --- | --- |
| `@nozomiishii/config/storybook/main` | `.storybook/main.ts` | Four bundled addons, `disableTelemetry` / `disableWhatsNewNotifications`, default `stories` globs |
| `@nozomiishii/config/storybook/preview` | `.storybook/preview.tsx` | Three shared addons, fixed clock via `MockDate`, `a11y.test: "error"`, `controls` / `docs` / `layout` defaults |
| `@nozomiishii/config/storybook/manager` | `.storybook/manager.ts` | `sidebar.showRoots: true`, light base theme (set `brandTitle` / `brandImage` per app) |
| `@nozomiishii/config/storybook/vitest.setup` | `.storybook/vitest.setup.ts` | Skip screenshots on failure, `blur()` before capture, run `toMatchScreenshot` (imported from consumer `.storybook/vitest.setup.ts`) |
| `@nozomiishii/config/vitest` | `vitest.config.ts` | `storybookProject` (`storybookTest`, `test.api.allowWrite: true`, viewport `1920x1200`, `threshold: 0.2`, `-screenshots/` path resolution) |

## Key Design Decisions

- Bundle only four side-effect-free addons
  - `@storybook/addon-a11y`, `@storybook/addon-docs`, `@storybook/addon-vitest`, and `storybook-addon-pseudo-states` are shipped in `dependencies`.
  - Features built into `storybook` core (Controls, Actions, Viewport, Backgrounds, Test, etc.) are not added separately.
  - Addons needing per-repo setup, such as `msw-storybook-addon` (requires `mockServiceWorker.js`) or `@storybook/addon-designs` (for Figma), are installed by consumers.
- Set `publicHoistPattern: ["*storybook*"]` in `pnpm-workspace.yaml`
  - Hoists bundled addons so bare specifiers resolve in consumer workspaces.
- Watch out for shallow spreads and array merging when extending `basePreview` or `storybookProject`
  - Spread nested objects like `definePreview({ ...basePreview, parameters: { ...basePreview.parameters, ... } })` so defaults such as `a11y.test: "error"` are preserved.
  - `mergeConfig` concatenates arrays, so override `test.browser.instances` with object spread instead of `mergeConfig`.
- Include `Renderer & { csf4: true }` in the `satisfies` clause of `basePreview`
  - In Storybook 11, `ProjectAnnotations` enables `parameters` type checking and literal inference only when `TRenderer["csf4"] extends true`.
  - Using `Renderer` alone widens `layout`, `a11y.test`, `docs.toc`, and `docs.canvas.sourceState` to `string` or `boolean`, causing type errors in consumer `definePreview({ ...basePreview })` calls.
- Default `a11y.test` to `"error"`
  - Integrating `@storybook/addon-a11y` with `@storybook/addon-vitest` catches `axe-core` violations across every story without writing separate test files.
  - Override individual stories that need exceptions with `parameters: { a11y: { test: "todo" } }`.
- Keep `@vitest/browser-playwright` as a consumer `peerDependency`
  - `@vitest/browser-playwright` requires an exact patch-version match with `vitest`, so consumers pin both together.
  - Passing `storybookProject({ provider: playwright })` from the consumer shares the `1920x1200` viewport config without coupling versions.
- Explicitly set `test.api.allowWrite: true` in `storybookProject`
  - Starting in `@storybook/addon-vitest` 11.1, `allowWrite` is overridden to `false` by default, preventing Vitest 5 `toMatchScreenshot` from saving baseline screenshots unless explicitly enabled.
- Store baseline screenshots in `-screenshots/`
  - The leading `-` keeps stories placed under `src/routes/` excluded from TanStack Router route discovery.

## Bundled Reusable Workflows

Reusable workflows for VRT and Cloudflare Workers Storybook deployment are also included under `.github/workflows/`.

| Workflow | Purpose | Main Prerequisites |
| --- | --- | --- |
| [storybook-test.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-test.yaml) | On same-repo PRs, runs `--update` for all stories and auto-commits updated screenshots via GitHub App; on fork PRs, `push`, or `workflow_dispatch`, checks diffs only | `OP_SERVICE_ACCOUNT_TOKEN` (`op://nozomiishii-ci/github/APP_ID`, `APP_PRIVATE_KEY`), `mise.toml` (`node`, `pnpm`, `gh`), `pnpm test --project storybook` |
| [storybook-preview.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-preview.yaml) | Builds Storybook per `pull_request`, deploys a Cloudflare Workers preview, verifies Access protection, and comments the URL on the PR | `OP_SERVICE_ACCOUNT_TOKEN`, `mise.toml` (`node`, `pnpm`, `op`, `jq`, `gh`), `pnpm storybook:build`, `cf`, `.env.deploy`, `.storybook/cloudflare.config.ts` |
| [storybook-deploy.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-deploy.yaml) | Builds Storybook on `main` merges, deploys to Cloudflare Workers production, and verifies Access protection | `OP_SERVICE_ACCOUNT_TOKEN`, `mise.toml` (`node`, `pnpm`, `op`), `pnpm storybook:build`, `cf`, `.env.deploy`, `.storybook/cloudflare.config.ts`, `verify-url` |

- VRT steps for `storybook-test.yaml` and the shared Access verification (`cloudflare-access-verify`) are extracted into Composite Actions under `.github/actions/` and referenced with `uses: $/.github/actions/...` (self-repository syntax). Deployment steps for `storybook-preview.yaml` and `storybook-deploy.yaml` are written inline in each workflow.
- `runs-on` defaults to `ubuntu-latest`; private repositories pass `with: { runs-on: self-hosted }`.

## When to Revisit

- Once usage stabilizes across repositories, move `.github/workflows/storybook-{test,preview,deploy}.yaml` and the matching `.github/actions/` to [nozomiishii/workflows](https://github.com/nozomiishii/workflows) to decouple their release cycle from `@nozomiishii/config`.
- If Storybook-related dependency weight becomes an issue for non-web repositories, consider splitting into a separate package ([Package Design](/en/docs/package-design)).
