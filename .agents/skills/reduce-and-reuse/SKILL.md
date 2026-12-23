---
name: reduce-and-reuse
description: Reduce total lines of code and duplication across a repository while preserving 100% of existing behavior, APIs, and UI states. Use when asked to shrink, deduplicate, consolidate, or simplify components, hooks, or backend controllers.
---

# Reduce & Reuse Refactoring

## Rules

1. **Behavior lock:** Never drop features, edge cases, auth/validation checks, or response shapes. Treat tests, types, and route contracts as invariants.
2. **Consolidate before deleting:** Extract shared helpers, hooks, query builders, or UI primitives only when **2+ call sites** share the same logic or layout.
3. **Flatten over-abstraction:** Remove pass-through wrappers, dead props, unused state, redundant `useEffect` chains, and one-off adapters.
4. **Keep diffs reversible:** Group edits by module/feature; avoid big-bang rewrites across unrelated domains.

## Workflow

1. **Inventory duplication:** Scan components, hooks, API clients, formatters, and controller queries for repeated patterns (e.g., repeated table/card shells, modal/dialog wiring, date-range parsing, pagination/filter params).
2. **Rank targets by LOC savings × risk:** Start with pure helpers, shared UI primitives, and duplicated query/mutation hooks before touching core state machines.
3. **Refactor incrementally:**
   - Merge identical components into parameterized/compound primitives.
   - Replace copy-pasted fetch/error/invalidation blocks with a shared factory or hook.
   - Delete unreachable branches, unused exports, and dead types.
4. **Verify:** Run typecheck, lint, unit/integration tests, and report a before/after file & line-count delta plus any behavioral caveats.
