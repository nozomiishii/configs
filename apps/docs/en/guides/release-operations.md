---
title: "Release Operations"
description: "Release Please configuration rationale and automated publishing flow using npm Trusted Publishers (OIDC)."
---

# Release Operations

Version bumps and npm publishing for `@nozomiishii/config` are automated via `release-please.yaml` in [nozomiishii/workflows](https://github.com/nozomiishii/workflows) and [.github/workflows/release.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/release.yaml).

## Release Please Settings Rationale

Because [.github/.release-please-config.json](https://github.com/nozomiishii/config/blob/main/.github/.release-please-config.json) only accepts strict JSON without comments (the [official schema](https://github.com/googleapis/release-please/blob/main/schemas/config.json) sets `additionalProperties: false`), the rationale for each key is recorded here.

| Key | Value | Reason |
| --- | --- | --- |
| `include-component-in-tag` | `false` | The default `true` produces `@nozomiishii/config-v1.0.0`. Setting `false` keeps tags at `v1.0.0` for a single-package repo |
| `pull-request-title-pattern` | `"chore: release ${version}"` | Matches the [commitlint rules](/en/tools/commitlint) (no scopes) instead of the default `chore(main): ...` |
| `bootstrap-sha` | Initial commit SHA | Prevents scanning overly deep history and hitting GitHub API rate limits |

## npm Publishing Flow

- The `publish` job in [.github/workflows/release.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/release.yaml) runs only when a release PR is merged and a new tag is created (`releases_created == 'true'`).
- It pins checkout to the release tag so back-to-back merges cannot publish the wrong commit.

```yaml
ref: ${{ needs.release-please.outputs.tag_name }}
```

- Authentication uses [npm Trusted Publishers (OIDC)](https://docs.npmjs.com/trusted-publishers) with `publishConfig.provenance: true` instead of long-lived npm tokens.

## Repository Settings Source of Truth

Branch protection, squash merge, and required status checks (`CI / required`, `recommended / required`) are managed with OpenTofu in [nozomiishii/infra](https://github.com/nozomiishii/infra). Do not modify them directly in the GitHub UI or via `gh api`.
