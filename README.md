# workflow-bootstrap

[中文说明](./README.zh-CN.md)

A single-file, zero-dependency Agent Skill that bootstraps a tailored, self-contained **six-pillar engineering workflow** for any software project in one explicit invocation — and then detaches.

Instead of shipping rigid templates or binding your project to someone else's toolchain, `workflow-bootstrap` locks in the six core engineering mechanisms that prevent regressions and shallow verification, while leaving all repository layout, tooling, commands, and domain choices to your coding agent after inspecting and researching your project.

## The Six Pillars

1. **`plan-standard` Document** — Ground non-trivial changes in real code and history, compare at least two structurally distinct approaches, establish verifiable contracts and a pre-implementation failing baseline, and define clear human-escalation boundaries.
2. **`REVIEW.md`** — Maintain a path/scope-triggered (`Trigger`, `Check`, `Seen in`) review rulebook read from the trusted baseline/trunk, with pre-review sanity checks, independent read-only review, `[Important]` blocking severity, and high-risk path coverage.
3. **Daily Retrospective & Recurring-Issue Escalation** — Harden every blocking defect immediately, escalate recurring mistakes along an automation-first ladder (**automated check -> workflow gate -> `REVIEW.md` rule**), and wire a real schedulable or one-command invocable daily retrospective entry point that also prunes stale rules.
4. **Isolated Real Test Environment** — Build and run a minimal isolated local real-boundary smoke check during bootstrap, produce a `plan-standard` setup plan plus human prerequisite list for deeper external environments, enforce strict isolation from personal/production state, and calibrate mocks against reality.
5. **Parallel Static Review + Real-Environment Review** — Run independent static/logic review and real-environment end-to-end review in parallel for non-trivial changes, wait for both tracks before consolidating fixes, cap review rounds, and isolate shared test resources.
6. **Full Evidence-Based Acceptance** — Map every requirement to concrete three-part acceptance scenarios, deliver dynamic end-to-end evidence (never a single static snapshot or mocks passed off as real passes), record unavoidable gaps honestly as `not verified`, and remove superseded code and docs on delivery.

## Installation

`SKILL.md` follows the open Agent Skills format (`disable-model-invocation: true`) and has no runtime dependencies.

Place `SKILL.md` in a `workflow-bootstrap/` folder inside your coding agent's skills directory:

```text
<your-skills-dir>/workflow-bootstrap/SKILL.md
```

For example, clone this repository or copy `SKILL.md` directly into your project-level or user-level skills directory.

## Usage

Invoke the skill **explicitly once** inside a target project:

```text
/workflow-bootstrap
```

Your agent will:
1. Inspect the repository (read-only) and research proven domain practices where testing, guards, or gates have gaps.
2. Propose a tailored six-pillar design and ask only genuine choices that code inspection cannot answer.
3. Create or integrate the native workflow files, build and run a minimal isolated local smoke check, wire a runnable daily retrospective entry point, and detach.

Future work runs entirely on the project's own files — you do not need to invoke `workflow-bootstrap` again.

## Non-Goals

- **Not a template pack**: does not copy boilerplate docs or another repository's review rules.
- **Not a stack-bound scaffold**: makes no assumptions about programming language, package manager, VCS, branch naming, hosting platform, OS shell, or model provider.
- **Not a permanent runtime dependency**: runs once to bootstrap native rules and gets out of the way.

## Repository Layout & Self-Check

```text
workflow-bootstrap/
├── SKILL.md            # Standalone skill definition
├── README.md           # English documentation
├── README.zh-CN.md     # Chinese documentation
├── LICENSE             # MIT License
└── scripts/
    └── check.mjs       # Bidirectional guard (anti-dilution + anti-hardcoding + privacy)
```

Run the repository self-check (requires Node.js 18+):

```text
node scripts/check.mjs
```

## License

[MIT](./LICENSE)
