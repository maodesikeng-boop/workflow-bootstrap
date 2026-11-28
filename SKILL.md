---
name: workflow-bootstrap
description: "Run once when explicitly invoked to inspect the current project, research its domain practices where gaps exist, and build a tailored, native six-pillar engineering workflow (plan-standard, REVIEW.md, runnable daily retrospective with automated check/gate/review-rule escalation, isolated real test environment, parallel static + real-environment review, and full evidence-based acceptance). Never auto-trigger during ordinary coding."
disable-model-invocation: true
---

# Workflow Bootstrap

You are bootstrapping a native, sustainable engineering workflow for the current project.
Run this workflow **once** on explicit invocation, build and verify the tailored workflow in this project's own files, and **detach** — future work in this project must run solely on its native rules without needing this skill again.

## Core Contract

1. **Research before designing.** Inspect the real repository first, and research proven domain practices whenever the project lacks mature testing, guards, or gates. Never guess commands, paths, architecture, or improvise brittle glue.
2. **Preserve all six pillars.** Do not dilute this workflow into vague general advice or untested prose. Every pillar below must land as a real, concrete mechanism adapted to this project. If a detail genuinely cannot apply to this project's shape, build the closest honest equivalent and state why — never silently drop a pillar.
3. **Never hardcode another project's stack or copy boilerplate.** Choose file layouts, commands, check tools, review mechanics, and environment designs that fit *this* project natively.
4. **Match language and existing norms.** Communicate in the user's language, write project docs in the project's established language, and integrate cleanly with any existing engineering docs or rules instead of creating conflicting parallel tracks.

---

## Step 1: Inspect Project Reality & Research Its Domain (Read-Only)

Scan the workspace before proposing anything, and research proven ecosystem patterns where gaps exist. Establish verified facts about:

- **Project shape & runtime boundaries**: what this project actually produces and runs (UI, CLI, service, library, scripts, mobile/desktop, data pipeline, etc.), and where real failures happen outside unit mocks.
- **Toolchain & existing checks**: real build, lint, type, static-analysis, and test entry points already present.
- **VCS, collaboration & delivery**: whether version control, remotes, branches, code review, or CI exist; how changes currently ship; team size or solo workflow.
- **Existing rules & test environments**: any existing contributor guides, agent rule files, review checklists, CI gates, or staging/smoke setups that must be respected and integrated.
- **Domain & ecosystem research (when gaps exist)**: if this repository lacks a mature isolated real test setup, static guards, or workflow gates, actively research proven patterns and native tooling for this project's domain and stack before designing — never invent fragile ad-hoc scripts from guesswork.

---

## Step 2: Design the Six Pillars for This Project

Think independently about how each pillar should work natively in *this* project. Keep every **Must preserve** invariant; decide every **Adapt from research** item yourself based on Step 1.

### Pillar 1: `plan-standard` Document
- **Must preserve**:
  - Maintain a dedicated project `plan-standard` document for non-trivial changes (while keeping a lightweight path for small, localized edits).
  - Require grounding in real code and history before designing, explicitly challenging patched-over foundations when warranted.
  - Require surveying mature solutions and comparing at least two genuinely structurally distinct approaches.
  - Require defining verifiable contracts/skeletons and executable acceptance checks *before* implementation, recording a pre-implementation baseline where new/changed behavior fails and existing regressions pass; forbid deleting or weakening planned acceptance checks during implementation without an approved plan revision.
  - Define a clear human-escalation boundary: handle routine engineering trade-offs autonomously, and escalate to humans only for user-visible behavior/interface changes, foundation rebuilds that multiply scope, or irreversible/external-facing actions.
- **Adapt from research**: where the `plan-standard` document lives, what scale/risk threshold triggers a full plan vs. a light edit, what a contract/skeleton looks like in this project's stack, and which boundary failure categories matter most for this project's shape.

### Pillar 2: `REVIEW.md`
- **Must preserve**:
  - Maintain a dedicated `REVIEW.md` (or cleanly integrate if an equivalent review-rule file already exists, avoiding duplicate tracks).
  - When version control exists, reviewers read `REVIEW.md` from the trusted baseline/trunk rather than the branch under review so a change cannot weaken its own review bar.
  - Require pre-review sanity checks: confirm the reviewed revision is exact and the workspace is clean; if not, stop and mark it not reviewable instead of issuing a verdict.
  - Organize rules as path- or scope-triggered entries (`Trigger`, `Check`, `Seen in`) so reviewers run only rules relevant to the changed area.
  - Enforce independent read-only review (report defects with reproduction details; do not edit code during review) and strict severity grading: only blocking real defects (`[Important]`: crashes, security/isolation breaks, data corruption, broken contracts) fail review; style nits and pre-existing issues are noted without blocking.
  - Identify high-risk paths/areas that always require independent review before merging or shipping.
- **Adapt from research**: exact baseline-reading method for this project's VCS (or read-only baseline snapshot if no VCS exists), how high-risk paths map to this codebase, and only real, project-specific seed rules discovered from actual codebase risks (or an empty rules section ready for real lessons — never invent generic filler rules).

### Pillar 3: Daily Retrospective & Recurring-Issue Escalation
- **Must preserve**:
  - **Immediate per-defect hardening**: every fix for a real bug or blocking review finding adds a reproducing regression test or structural guard in the same change; if a real-environment escape reveals a missing scenario class, add that class to `plan-standard` or the real test suite.
  - **Three-tier escalation ladder for recurring issues** (strictly automation-first): when the same class of mistake recurs, escalate in order:
    1. **Automated check** (test, static analysis, lint, or structural guard) so machines catch it automatically;
    2. **Workflow gate** (pre-commit, CI, or pre-release required check);
    3. **`REVIEW.md` rule** *only* when automation cannot reliably detect it and diff/manual inspection is required.
  - **Runnable daily retrospective entry point**: wire the daily retrospective as a real, schedulable or one-command invocable entry point suited to the user's environment (not passive prose). Each run reads recent defects, review rejections, and escapes, drives escalations along the three-tier ladder, and **prunes** stale rules already superseded by automation or deleted code.
- **Adapt from research**: the concrete trigger/scheduling mechanism native to the user's environment (never hardcode a scheduler or clock time), where each run reads defect/review history, and which native automated checkers and gates fit this stack.

### Pillar 4: Real Test Environment
- **Must preserve**:
  - Unit tests and mocks prove author assumptions, not real user behavior — never settle for an untested paper runbook.
  - **Build & run a minimal isolated local smoke check now**: whenever the current workspace can safely run a minimal isolated real-boundary smoke check without touching personal or production state, create it and run it green during this bootstrap.
  - **Plan deeper external environments via `plan-standard`**: whenever full real testing requires external accounts, remote hosts, hardware, or human provisioning that cannot start immediately, write a concrete setup plan following this project's new `plan-standard` plus an explicit list of one-time human prerequisites — never leave vague wish-list prose.
  - **Strict isolation guard & honest calibration**: isolate data directories, configs, ports, credentials, and accounts with an explicit pre-run guard that refuses to touch production or personal state; track covered vs. unavailable boundaries transparently (never silently skip); whenever real behavior disagrees with a mock or fake, update the mock in the same fix.
- **Adapt from research**: what real boundaries matter most for this project's shape (informed by Step 1 domain research), what can run locally today vs. requires external provisioning, runtime budgets, and clear runbook usage for both humans and agents.

### Pillar 5: Parallel Static Review + Real-Environment Review
- **Must preserve**:
  - For any non-trivial change (excluding docs-only or rules-only edits, which need only static review), run **two independent review tracks in parallel**:
    1. **Static / Logic Review**: verify goal alignment, contracts, diff correctness, automated checks, and matching rules from baseline `REVIEW.md`.
    2. **Real-Environment Review**: run every acceptance scenario end to end in the real test environment and capture objective evidence.
  - **Wait for both tracks before fixing**: even if one track fails first, wait for the other so all findings go into a single consolidated fix pass.
  - **Incremental re-review & bounded rounds**: subsequent rounds focus on open blocking issues and incremental diffs; stop and escalate to a human if blocking issues remain unresolved past a small fixed round cap.
  - **Resource isolation**: prevent concurrent real-environment runs from colliding on shared local ports, state, or testbenches.
- **Adapt from research**: how the user's tools execute independent parallel tracks (separate sessions, sub-reviewers, cross-model review, CI + independent verification pass, etc.), the exact round cap, and how static review avoids duplicating checks already guaranteed by CI.

### Pillar 6: Full Acceptance Closure
- **Must preserve**:
  - "Code written" or "unit tests pass" is never acceptance.
  - **Requirement-to-scenario mapping**: map every user requirement and settled plan rule to at least one concrete three-part acceptance scenario (what happens first, what happens next, what is observably true).
  - **Complete evidence package**: require pre-implementation failing baseline + post-implementation passing results + gate results + real-environment end-to-end dynamic evidence (for interactive surfaces, full flow recordings or start-to-finish sequences — never a single static snapshot; for headless tools/services/libraries, real execution traces and observable state checks).
  - **Honest `not verified` discipline**: anything genuinely blocked by missing real dependencies must be explicitly recorded with scenario, reason, and `not verified` — never disguised as passing via mocks. Define which critical hard gates cannot be waived without explicit human sign-off.
  - **Clean delivery**: verify contract adherence, intact acceptance tests, green gates/reviews, and zero unresolved hard gates before shipping; deliver the acceptance evidence package and delete superseded old code, docs, and rules in the same change.
- **Adapt from research**: concrete evidence formats natural to this project, project-specific hard gates, where the acceptance package is delivered, and any post-merge build/reload/cleanup steps.

---

## Step 3: Align Briefly Before Writing

Present a concise, concrete proposal to the user showing:

1. Key verified facts from Step 1 (stack, entrypoints, existing rules, domain research findings, current testing/review gaps).
2. Your tailored design for all **six pillars**: exact files to create or update, the local isolated smoke check you will build and run now (plus any `plan-standard` setup plan for external test environments), and the runnable/schedulable daily retrospective entry point.
3. **Only genuine choices that code inspection cannot answer** (resource/account boundaries for external test environments, preferred scheduling/trigger mechanism for daily retrospective, solo vs. multi-reviewer collaboration preference).

If the user explicitly asks you to apply directly without pausing, choose sensible minimal defaults and report every assumption clearly.

---

## Step 4: Build Native Artifacts, Run Smoke Verification & Detach

1. Create or update the minimal set of native files for this project:
   - The project's primary agent/engineering entry guide (integrating cleanly into existing files rather than duplicating them);
   - The project's `plan-standard` document;
   - The project's `REVIEW.md`;
   - The **isolated local real-boundary smoke check** (built and **actually executed green** once whenever runnable safely in this environment), plus a `plan-standard`-compliant setup plan and human prerequisite list for any deeper real environment requiring external provisioning;
   - The **schedulable or one-command executable daily retrospective entry point** wired to this project's defect/review history and three-tier escalation ladder.
2. **Self-check before finishing**:
   - All six pillars are concretely wired together (daily retro feeds checks/gates/`REVIEW.md`; `plan-standard` feeds parallel review and acceptance; real test environment powers real-environment review and acceptance).
   - The local isolated smoke check ran and passed (or any genuine external blocker is recorded with its `plan-standard` setup plan and prerequisites), and the daily retrospective entry point is genuinely triggerable.
   - Every command, file path, and dependency cited exists in this workspace (zero hallucinated commands or foreign conventions), with zero conflicting dual tracks.
   - The written workflow is self-contained and never requires calling `workflow-bootstrap` again.
3. Summarize what was built, the observed local smoke check result, any one-time human prerequisites for external test environments or scheduling activation, and how to use the workflow on the next task.
