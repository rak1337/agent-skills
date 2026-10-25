# 2026-10-25 · morluto/rea reference update

**Source:** `morluto/rea` from `447907f` to `ff6d96b`.

**Changed skill:** `rea`.

**Files:** `references/native-and-artifacts.md` (+15 lines).

**Change:** Documents the new `detail: "summary"` path for large call graphs and repeated native
queries, including `native-observation` pages, `native-context` facets, and the rule that a context
digest only applies to the same inspected profile. No script, tool contract, or install step changed.

**Decision:** update and re-pin.

**Procedure:**

```bash
pnpm agent-skills refresh --check --source rea
# read the changed reference and the upstream commit
pnpm agent-skills refresh --apply --source rea
pnpm catalog:build
pnpm check
```

**Verification:** the vendored file matches the upstream file at `ff6d96b`; the catalog was rebuilt;
`pnpm check` passed; `reports/latest.json` shows all 14 sources current after the follow-up check.

**Notes:** the upstream moved between the first check (`a0ddb83`) and the apply (`ff6d96b`). The
apply pulled the newer commit; the reference diff was the same addition. This is why the pin is
always rechecked at apply time.
