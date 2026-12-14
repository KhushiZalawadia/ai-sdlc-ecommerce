# Project Identity

This repository is a demo ecommerce application built through an AI-driven SDLC, with React JS, Material UI, and Redux Toolkit in the frontend; a .NET 10 Web API in C#; and PostgreSQL through EF Core. This file coordinates agent handoffs and artifacts; it does not generate code.

# Agent Registry

| Agent | Input | Output Path | Format |
|---|---|---|---|
| ba-agent | Feature brief and design notes | `outputs/user-stories/` | One Markdown file per feature, including Gherkin |
| architecture-agent | `outputs/user-stories/*.md` | `outputs/architecture/` | `spec.md` and `api-contract.md` |
| frontend-agent | Architecture spec and API contract | `frontend/` | React JS and Material UI source |
| backned-agent | Architecture spec and API contract | `backned/` | .NET 10 Web API source |

# SDLC Phases

1. Requirement: ba-agent turns feature briefs and design notes into user stories.
2. Gherkin: ba-agent adds testable Gherkin scenarios to each feature story.
3. Architecture: architecture-agent defines components, data, and API contracts.
4. Code: frontend-agent and backned-agent implement code in their respective top-level folders.
5. Test: both code agents run relevant checks and document results as Markdown in `outputs/test-results/`.

# Handoff Contracts

| From → To | Required artifact |
|---|---|
| Product owner → ba-agent | Feature brief and design notes |
| ba-agent → architecture-agent | `outputs/user-stories/<feature-slug>.md` with story and Gherkin scenarios |
| architecture-agent → frontend-agent | `outputs/architecture/spec.md` and `outputs/architecture/api-contract.md` |
| architecture-agent → backned-agent | `outputs/architecture/spec.md` and `outputs/architecture/api-contract.md` |
| frontend-agent → Test phase | Frontend code in `frontend/` and Markdown results in `outputs/test-results/` |
| backned-agent → Test phase | Backend code in `backned/` and Markdown results in `outputs/test-results/` |

# Agent Ownership and Phase Boundaries

- Run exactly one agent phase at a time. Do not activate implementation agents before their required artifacts exist.
- `ba-agent` is requirements-only: write only `.md` files under `outputs/user-stories/`.
- `architecture-agent` is architecture-only: write only `.md` files under `outputs/architecture/`.
- `frontend-agent` is frontend-only: write only implementation and test artifacts under `frontend/`.
- `backned-agent` is backend-only: write only implementation and test artifacts under `backned/`.
- No agent may create or modify files outside its assigned output root.
- No agent may scaffold, edit, or install dependencies in another agent's output root.
- Never create `.github/`, `outputs/`, `frontend/`, or `backned/` as a side effect of running an unrelated agent.
- A request for implementation does not authorize the BA agent or architecture agent to write code or scaffold projects.
- Before handing off, verify that the producer wrote only within its assigned output root.

# Global Conventions

- Name Markdown artifacts with lowercase kebab-case and the `.md` extension.
- Keep `.github/` for metadata only: instructions and agent definitions; never put application code there.
- Keep frontend code in top-level `frontend/`, backend code in top-level `backned/`, and generated artifacts in `outputs/`.
- Use `type(scope): imperative summary` commit messages, such as `feat(cart): add quantity updates`.
- Frontend is TypeScript: source files are .ts or .tsx, styles are .scss.

# Guardrails

- Never use mock data in production code; call only approved, real APIs.
- Never include secrets, tokens, credentials, or PII in logs.
- Do not fabricate APIs, requirements, or behavior; record unknowns for clarification.
