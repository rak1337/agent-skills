---
name: release-notes
description: Use when asked to release, tag, or publish a version, to decide a semver bump, or to write or repair CHANGELOG.md. Reads the changes since the last release, picks the bump by rule, writes user-facing notes, runs the checks, then tags and publishes only when the user asked for it. Not for PR descriptions (use file-pr).
---

# Release Notes

A release is a promise about what changed. Base the version number and the notes on the diff, and
publish only a tree that passed its checks.

## 1. Find the last release

```bash
git describe --tags --abbrev=0
git log --oneline "$(git describe --tags --abbrev=0)"..HEAD
git diff --stat "$(git describe --tags --abbrev=0)"..HEAD
```

If there is no tag, use the version in the manifest and the first commit. Read the actual diff for
anything that touches a public surface: exported APIs, CLI flags, config keys, file formats, HTTP
routes, schemas, and documented behavior.

## 2. Pick the bump

Semantic versioning, decided by the largest change:

| Change | Bump |
| --- | --- |
| Something that worked stops working, or needs a change from users: removed or renamed API, flag, config key, changed default, dropped runtime version | Major |
| New capability that existing users can ignore | Minor |
| Fix, docs, internal refactor, dependency update with no behavior change | Patch |

- Below 1.0.0, a breaking change bumps the minor version. Say so in the notes.
- If the project has its own policy, such as calendar versions or a release script, follow it.
- If the user named a version, use it. If the diff contradicts it (they asked for a minor release
  and something breaks), say so before continuing.

## 3. Write the changelog entry

Use the project's existing format. If there is none, use this:

```markdown
## 1.4.0 — YYYY-MM-DD

One sentence on what this release is about.

### Added
- What users can now do, in their terms.

### Changed
- What behaves differently, and what to do about it.

### Fixed
- The symptom that is gone, not the internal cause.

### Removed
- What is gone and what to use instead.
```

- Write for users, not for the team. "Install now works on Windows paths with spaces", not
  "refactor path join".
- Group by effect, not by commit. Ten commits can be one line. Skip changes users cannot see.
- Every breaking change says what to do, with a before and after when it helps.
- Credit outside contributors when the project does.
- Run unslop over the entry.

## 4. Bump and check

1. Update the version wherever the project stores it: `package.json`, `pyproject.toml`,
   `Cargo.toml`, a `VERSION` file, CLI `--version` constants, and docs that print it. Search for
   the old version string to find them.
2. Run the project's full check and build. A release on a red tree is not a release.
3. Commit the version bump and changelog together: `Release vX.Y.Z`.

## 5. Tag and publish

Only when the user asked for a release:

```bash
git tag -a vX.Y.Z -m "vX.Y.Z"
git push origin <branch> vX.Y.Z
gh release create vX.Y.Z --title "vX.Y.Z" --notes-file <entry.md>
```

- Use the same tag style as earlier releases (`v1.2.3` or `1.2.3`).
- Release notes are the changelog entry without its heading.
- Registry publishing (npm, PyPI, crates.io) is a separate, explicit step. Ask first, and run the
  project's own publish script when it has one.
- If any step fails after the tag is pushed, do not delete or move a published tag. Fix forward
  with a patch release.

## Report

Tell the user the version, why that bump, where the tag and release are, and anything you did not
do, such as publishing to a registry.
