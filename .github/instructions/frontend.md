# Stack and Tools

- Use React JS, Material UI, Redux Toolkit, React Router, Axios, and Redux Toolkit Query (RTK Query).
- Keep all frontend application and feature code under top-level `frontend/`.

# Folder Structure

| Path | Responsibility |
|---|---|
| `frontend/src/pages/` | Route-level pages |
| `frontend/src/components/` | Shared UI components |
| `frontend/src/hooks/` | Reusable hooks and RTK Query endpoint hooks |
| `frontend/src/api/` | Axios configuration and RTK Query API definitions |
| `frontend/src/theme/` | Material UI theme |
| `frontend/src/store/` | Redux store and slices |
| `frontend/src/routes/` | Route definitions and auth guards |

# Component Rules

- Use functional React components and one component per file.
- Name component files in PascalCase with the `.tsx` extension; use JSX without TypeScript-only syntax.
- Prefer Material UI components for UI primitives.
- Do not use inline CSS; use Material UI `sx`, theme styling, or a stylesheet.

# State Management

- Use Redux Toolkit slices for shared cart and authentication state.
- Use RTK Query for server data, caching, mutations, and refetching.
- Do not use React Context for global state or duplicate server data in Redux slices.

# Routing Map

| Path | Page | Auth Required |
|---|---|---|
| `/` | Product listing | No |
| `/products/:productId` | Product details | No |
| `/cart` | Shopping cart | No |
| `/checkout` | Checkout | Yes |
| `/login` | Login | No |
| `/account` | Account | Yes |

# API Client Rules

- Use Axios as the RTK Query base query transport, with the approved backend base URL.
- Define exactly one RTK Query endpoint and its generated hook for each API contract endpoint used.
- Call only real, approved API endpoints; never use mock data or fabricated responses.
- Handle request failures explicitly; do not convert failures into successful or empty data.

# UI States

- Every fetch must render loading, empty, and error variants as applicable to the response.
- Render successful data only after the request succeeds.

# Responsiveness

- Use Material UI Grid breakpoints `xs`, `sm`, `md`, and `lg` for responsive layouts.
- Keep key flows usable on narrow and wide screens.

# Accessibility

- Give interactive controls accessible names, using ARIA labels when visible text is insufficient.
- Support keyboard navigation and visible focus states.
- Maintain sufficient text and control color contrast.
