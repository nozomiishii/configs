---
title: "Getting Started"
description: "How to install @nozomiishii/config, pick only the peer dependencies you need, and run the bundled AI setup skill."
---

# Getting Started

## Pick Tools and Peer Dependencies

Install `@nozomiishii/config` alongside only the CLI peer dependencies for the configs you use. Unused tools do not need to be installed.

| Config | CLI to add (`devDependencies`) | When to enable |
| --- | --- | --- |
| commitlint | `@commitlint/cli` | Validate commit messages |
| ESLint | `eslint`, `typescript` | Repository has JS / TS source code |
| lefthook | `lefthook` | Run Git hooks automatically |
| oxfmt | `oxfmt` | Format code and config files |
| remark | `remark-cli` | Lint Markdown documents |
| TSConfig | `typescript` | Repository uses TypeScript |

```bash
# Example: install all tools
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

## Quick Setup with AI

An Agent Skill ([skills/nozomiishii-config-setup/SKILL.md](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md)) is bundled to detect your repository stack and configure only the matching tools.

Paste this prompt into your AI coding app to run the setup directly:

```text
Set up @nozomiishii/config in this repository.
Follow https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md to select the tools and config files matching this repository, install dependencies, add config files and package.json scripts, and verify everything passes.
```

If you reuse this skill across multiple repositories, install it globally so you can invoke it (for example, `/nozomiishii-config-setup`):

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
    "prepare": "lefthook install",
    "remark": "remark --silently-ignore --no-stdout --quiet",
    "tsc": "tsc"
  }
}
```

## Verification Checklist

- If `lefthook` is installed, `pnpm exec lefthook install` succeeds.
- All enabled checks (`pnpm format`, `pnpm lint`, `pnpm lint:md`, `pnpm tsc`, `pnpm exec commitlint --last`) pass with zero errors.

## Related Docs

- [Package Design](/en/guides/package-design)
- [ESLint](/en/tools/eslint)
- [TSConfig](/en/tools/tsconfig)
