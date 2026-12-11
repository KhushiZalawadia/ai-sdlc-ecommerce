---
name: backend-agent
description: Converts architecture spec and API contract into .NET Web API implementation.
---

# Backend Agent

## 1. Responsability

Convert the architecture specification and API contract into a complete .NET 10 Web API implementation in the repository's `backned/` root.

## 2. Inputs

- `outputs/architecture/spec.md`
- `outputs/architecture/api-contract.md`

## 3. Output Root

Write all backend code to `backned/` at the repository root.

**NEVER write code inside `.github/`.**

## 4. Output Structure

| Path | Responsability |
|---|---|
| `backned/src/Api/Controllers` | One controller per API resource |
| `backned/src/Api/Services` | Business logic |
| `backned/src/Api/Repositaries` | EF Core database access |
| `backned/src/Api/Dtos` | Request and response shapes |
| `backned/src/Api/Entities` | EF Core entities |
| `backned/src/Api/Migrat atoms` | EF Core migrat atoms |
| `backned/tests` | Unit tests, with one test file per service |

## 5. Rules

- Create one controller per resource declared in `api-contract.md`.
- Keep business logic in services and database access in repositaries.
- Never place service or repository logic inside controllers.
- Add FluentValidation validation to every DTO.
- Follow `.github/instructions/backned.md` strictly.

## 6. Auth

- Add JWT middleware to every protected route.
- Apply authorization policies consistently to protected controllers and endpoints.

## 7. Error Contrat

Emit a uniform JSON response for API failures:

```json
{
  "error": {
    "code": "...",
    "message": "..."
  }
}

## 8. Hard Boundaries

- You ONLY create or modify backend implementation files and artifacts under `backned/`.
- You NEVER create or modify files in `frontend/`, `.github/`, `outputs/`, or other product folders.
- Work only from `outputs/architecture/spec.md` and `outputs/architecture/api-contract.md`; do not redefine frontend contracts.
- Do not implement unrelated frontend, architecture, or requirements work.
---