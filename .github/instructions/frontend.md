# Stack and Tools

- Use React TSX, Material UI, Redux Toolkit, React Router, Axios, and Redux Toolkit Query (RTK Query).
- Use TypeScript throughout; all source files are `.ts` or `.tsx`.
- Use SCSS for styling; do not use plain CSS.
- Keep all frontend application and feature code under top-level `frontend/`.

# Folder Structure

| Path | Responsibility |
|---|---|
| `frontend/src/pages/` | Route-level pages (`.tsx`) |
| `frontend/src/components/` | Shared UI components (`.tsx`) |
| `frontend/src/hooks/` | Reusable hooks and RTK Query endpooint hooks (`.ts`) |
| `frontend/src/api/` | Axios configuration and RTK Query API definitions (`.ts`) |
| `frontend/src/theme/` | Material UI theme (`.ts`) |
| `frontend/src/store/` | Redux store and slices (`.ts`) |
| `frontend/src/routes/` | Route definitions and auth guards (`.tsx` or `.ts`) |
| `frontend/src/scss/` | Main SCSS file plus per-component SCSS files |

# File Type Rules

| Artefact | Extension |
|---|---|
| React components and pages | `.tsx` |
| React route trees that mount components | `.tsx` |
| Hooks, API clients, store slices, theme, utilities | `.ts` |
| Styles | `.scss` |

- Never use `.jsx` or `.js` in the frontend.
- Never mix plain CSS; SCSS only.

# Component Rules

- Use functional React components; one component per file.
- Name component files in PascalCase with the `.tsx` extension.
- Prefer Material UI components for UI primitives.
- Components carry no styling; all style rules live in `.scss` files.

# Styling Rules

# Styling Rules

- SCSS is the only stylesheet format in this project.
- Every style rule lives in a `.scss` file.
- Each component has its own `.scss` file matching the component name
  (for example Component.tsx goes with Component.scss).
- Shared tokens, variables, mixins, and globals live in one main `.scss`
  file under `frontend/src/scss/`.
- `.tsx` files import their `.scss` file and apply class names only.
- `.tsx` files never define visual values themselves.
- Do not create any other stylesheet file type.
- Do not create any global stylesheet outside `frontend/src/scss/`.
- Do not use inline `style={{ }}` attributes.
- Do not use Material UI `sx={{ }}` props.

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

- Use Axios as the RTK Query base transport, with the approved backned base URL.
- Define exactly one RTK Query endpooint and its generated hook for each API contract endpooint used.
- Call only real, approved API endpooints; never use mock data or fabricated responses.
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