# Stack and Tools

- Use .NET 10 Web API with C#, Entity Framework Core, FluentValidation, Npgsql, and JWT bearer authentication.
- Keep all backend application and feature code under top-level `backned/`.

# Layered Structure

| Layer | Folder | Responsability |
|---|---|---|
| Controller | `backned/Controllers/` | Route HTTP requests and return API responses |
| Service | `backned/Services/` | Implement application and business workflows |
| Repositary | `backned/Repositories/` | Encapsulate EF Core persistence access |
| DTO | `backned/DTOs/` | Define request and response contracts |
| Entity | `backned/Entities/` | Define persistence models and relationships |

# API Style

- Expose REST endpoints under `/api/v1`.
- Accept and return JSON only; use appropriate HTTP status codes.
- Use lowercase kebab-case route segments, such as `/api/v1/order-items`.

# Data Model Conventions

- Map PostgreSQL tables and columns to snake_case names.
- Use GUID/UUID primary keys for entities.
- Include `created_at` and `updated_at` UTC timestamps on persisted entities.

# Auth

- Protect authenticated endpoints with validated JWT bearer tokens.
- Issue, rotate, and revoke refresh tokens securely; store only their hashes.
- Use role claims with the exact roles `customer` and `admin`.
- Load signing keys and credentials from secure configuration, never source code.

# Validation

- Define FluentValidation rules for every request DTO.
- Register validation through the application pipeline and use the standard error contract.
- Keep controllers free of inline validation and business rules.

# Error Contract

Return errors using this uniform JSON shape:

```json
{ "error": { "code": "STRING", "message": "STRING" } }
```

# Migrations and Seed

- Make schema changes through reviewed EF Core migrations.
- Keep seed scripts deterministic and idempotent; never seed real credentials or production customer data.

# Logging

- Include a request ID and use structured logs.
- Never log secrets, tokens, credentials, or personally identifiable information (PII).
