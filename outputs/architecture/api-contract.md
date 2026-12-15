# Kartly Header and Footer API Contract

No API contract is required for the header or footer in this iteration. This no-endpoint statement applies to header/footer only: their content is static, is rendered by the client, and requires no server data or state. Footer text items, app badges, and social icons have no destinations and do not navigate.

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| None — no endpoints in scope | None | None | None | None | None | None |

## Shop by Category

| Endpoint | Method | Path | Auth | Request | Response | Errors |
|---|---|---|---|---|---|---|
| Category list | GET | `/api/v1/categories` | No authentication is specified by the story. Public read is the smallest conventional assumption; clarification is required if JWT authentication or a customer role is intended. | `None`; no query parameters or request body. | `200 OK` with a JSON array. Each item requires `name: string` and `image: string`, and may omit `discount: string`; for example, `[{"name":"Kids Wear","image":"<image-url>","discount":"UP TO 60% OFF"}]`. The backend supplies `discount` display text without client calculation. A successful empty array `[]` is valid. | Fetch failures return the standard error shape: `500 Internal Server Error` with `{ "error": { "code": "STRING", "message": "STRING" } }`. Loading and fetch-failure presentation states, including the centered "No Data to load. Please try again later." block, are frontend behaviors. |
