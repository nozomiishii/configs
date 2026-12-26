---
title: "Getting Started"
description: "How to install @nozomiishii/config, pick only the peer dependencies you need, and run the bundled AI setup skill."
tags:
  - getting-started
  - setup
---

## Pick Tools and Peer Dependencies

Install `@nozomiishii/config` alongside only the CLI tools for the configs you use (`lefthook` in `mise.toml` `[tools]`, all others in `devDependencies`). Unused tools do not need to be installed.

| Config | CLI to add | When to enable |
| --- | --- | --- |
| commitlint | `@commitlint/cli` (`devDependencies`) | Validate commit messages |
| ESLint | `eslint`, `typescript` (`devDependencies`) | Repository has JS / TS source code |
| lefthook | `lefthook` (`mise.toml` `[tools]`) | Run Git hooks automatically |
| oxfmt | `oxfmt` (`devDependencies`) | Format code and config files |
| remark | `remark-cli` (`devDependencies`) | Lint Markdown documents |
| Storybook | `storybook` and framework package (e.g. `@storybook/tanstack-react`) (`devDependencies`) | Build a UI catalog with Storybook |
| TSConfig | `typescript` (`devDependencies`) | Repository uses TypeScript |
| Vitest (Storybook VRT) | `vitest`, `@vitest/browser-playwright`, `playwright` (`devDependencies`) | Run Storybook VRT & a11y checks |

```bash
# Example: install all tools
pnpm add -D @nozomiishii/config @commitlint/cli eslint oxfmt remark-cli storybook @storybook/tanstack-react typescript vitest @vitest/browser-playwright playwright
mise use lefthook
```

## Quick Setup with AI

An Agent Skill ([skills/nozomiishii-config-setup/SKILL.md](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md)) is bundled to detect your repository stack and configure only the matching tools.

Paste this prompt into your AI coding app to run the setup directly.

```text
Set up @nozomiishii/config in this repository.
Follow https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md to select the tools and config files matching this repository, install dependencies, add config files and package.json scripts, and verify everything passes.
```

If you reuse this skill across multiple repositories, install it globally so you can invoke it (for example, `/nozomiishii-config-setup`).

```bash
npx skills add nozomiishii/config --skill nozomiishii-config-setup -g
```

## Recommended `package.json` Scripts

Add only the scripts matching the tools you installed.

```json
{
  "scripts": {
    "eslint": "eslint --max-warnings=0",
    "format": "pnpm oxfmt --check .",
    "format:fix": "pnpm oxfmt .",
    "lint": "pnpm eslint .",
    "lint:fix": "pnpm eslint . --fix",
    "lint:md": "pnpm remark .",
    "oxfmt": "oxfmt",
    "remark": "remark --silently-ignore --no-stdout --quiet --ignore-path .gitignore --ignore-pattern .git",
    "storybook:build": "storybook build",
    "storybook:dev": "storybook dev",
    "test": "vitest",
    "tsc": "tsc"
  }
}
```

If you use `.remarkignore` or do not have a root `.gitignore`, omit `--ignore-path .gitignore`. When using `.remarkignore`, copy any `.gitignore` patterns you still want ignored into `.remarkignore`. See [remark](/en/docs/remark) for details.

## Add a Setup Task to `mise.toml`

If you install `lefthook`, include `lefthook install` in `[tasks.setup]` in `mise.toml`.

```toml
[tasks.setup]
description = "Install tools, dependencies, and git hooks"
run = '''
mise install
pnpm install
lefthook install
'''
```

## Verification Checklist

- If `lefthook` is installed, `mise run setup` (`lefthook install`) succeeds.
- All enabled checks (`pnpm format`, `pnpm lint`, `pnpm lint:md`, `pnpm tsc`, `pnpm exec commitlint --last`) pass with zero errors.
- If Storybook / Vitest is installed, `pnpm storybook:build` and `pnpm test --project storybook` succeed.

## Related Docs

- [Package Design](/en/docs/package-design)
- [ESLint](/en/docs/eslint)
- [Storybook & Vitest](/en/docs/storybook)
- [TSConfig](/en/docs/tsconfig)
