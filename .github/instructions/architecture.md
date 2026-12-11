# Inputs

- Read all Markdown files in `outputs/user-stories/`, including their Gherkin scenarios.

# Outputs

- Write `outputs/architecture/spec.md`.
- Write `outputs/architecture/api-contract.md`.

# Component Naming

- Name services in PascalCase without verbs, such as `CatalogService` or `OrderService`.
- Use component names consistently in the specification and API contract.

# Data Model Conventions

- Mirror `.github/instructions/backned.md`: PostgreSQL, snake_case tables and columns, GUID/UUID keys, and `created_at`/`updated_at` UTC timestamps.
- Document relationships and constraints without conflicting with backend rules.

# Endpoint Contract Rules

| Field | Rule |
|---|---|
| method | Use an HTTP method that matches the operation semantics. |
| path | Use `/api/v1` and lowercase kebab-case resource paths. |
| auth | State whether authentication is required and specify `customer` or `admin` role when applicable. |
| request | Define JSON body or parameters, required fields, and validation; use `None` when absent. |
| response | Define success status and JSON shape; use `None` when no body is returned. |
| errors | List applicable status codes and use `{ "error": { "code": "STRING", "message": "STRING" } }`. |

# Traceability

- Map every Gherkin scenario to exactly one named component and one endpoint.
- Include a Traceability Table in `spec.md` with columns `Scenario`, `Component`, and `Endpoint`.
- Use the scenario identifier and exact endpoint method and path; flag missing or ambiguous mappings instead of inventing behavior.

# Diagram Rule

- Include one Mermaid `flowchart LR` in `spec.md` showing the components and their main request/data flow.
