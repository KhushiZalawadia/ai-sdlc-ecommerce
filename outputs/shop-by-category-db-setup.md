# Shop by Category: PostgreSQL setup and verification

This guide follows the category migration, `CategoryDbContext`, API configuration, and frontend API client in this repository. Run the commands from the repository root unless noted otherwise.

## 1. Create or choose a PostgreSQL database

Use an existing development database if you have one. Otherwise, connect to a different database first (for example, PostgreSQL's maintenance database), then run:

```sql
CREATE DATABASE kartly_dev;
```

Do not run `CREATE DATABASE` while connected to `kartly_dev` itself. The database role must have permission to create databases. If the database already exists, skip this statement.

## 2. Configure the API connection securely

`Program.cs` reads `ConnectionStrings:DefaultConnection`, and configures Npgsql. In PowerShell, set its environment-variable form in the same terminal that you will use for migrations and to run the API:

```powershell
$env:ConnectionStrings__DefaultConnection = "Host=<POSTGRES_HOST>;Port=<POSTGRES_PORT>;Database=kartly_dev;Username=<DB_USER>;Password=<DB_PASSWORD>"
```

Replace every angle-bracketed value with your local PostgreSQL connection details. These are placeholders, not real credentials or a suggested port. Environment variables keep the connection string out of tracked source files; do not commit credentials.

## 3. Apply the EF migration

The migration `20261214132215_CreateCategories` creates `categories` and inserts the 22 deterministic story categories. Run EF migrations against a fresh database; do not manually create the table or insert those rows first. EF records applied migrations in its migration-history table. If you manually create the same objects first, EF will not know that the migration was applied and can fail when it tries to create the existing table. Use a fresh database or have an owner reconcile the migration history before proceeding—do not blindly insert duplicate seed rows.

**Repository prerequisite:** the API project currently references EF Core and Npgsql, but does not reference `Microsoft.EntityFrameworkCore.Design`; this environment also does not have the `dotnet-ef` command installed. Consequently, the migration command below is the correct project/context invocation, but it cannot run until the EF design-time package (matching EF Core 10) is added to the API project and the EF CLI is installed. Adding that package changes project configuration and is not included in this documentation-only change.

Once those prerequisites are present and the connection-string environment variable is set, run from the repository root:

```powershell
dotnet ef database update --project .\backned\src\Api\Kartly.Api.csproj --startup-project .\backned\src\Api\Kartly.Api.csproj --context Kartly.Api.Data.CategoryDbContext
```

The API does not apply migrations automatically at startup.

## 4. Replace placeholder image values

Inspect every row and its actual persistence columns:

```sql
SELECT id, name, image_url, discount_text, created_at, updated_at
FROM categories
ORDER BY id;
```

The migration's `/images/categories/...jpg` values are **placeholders, not actual image assets**. Replace each `image_url` with the real URL or path for that category. It must point to an image hosted somewhere the frontend can load—for example, a path served by the frontend or an absolute URL on your own image host. A path that exists only in the database or on a developer's disk will not make an image available to the browser. No image host or asset URLs are configured by this repository.

Use this statement once per category, substituting the actual value and exact category name before executing:

```sql
UPDATE categories
SET image_url = '<REAL_IMAGE_URL_OR_FRONTEND_SERVABLE_PATH>'
WHERE name = '<EXACT_CATEGORY_NAME>';
```

For example, replace the two quoted placeholders with the actual image location and a name from the seeded rows; do not leave placeholder values in the database. Repeat until every category has a real, reachable image value. Check for remaining seeded paths with:

```sql
SELECT name, image_url
FROM categories
WHERE image_url LIKE '/images/categories/%'
ORDER BY name;
```

## 5. Verify the API and frontend

1. Start the API from the repository root, with the connection-string variable still set:

   ```powershell
   dotnet run --project .\backned\src\Api\Kartly.Api.csproj
   ```

   There is no API `launchSettings.json` in this project. Use the actual listening URL printed by the running app; do not assume a port.

2. Call the endpoint using that URL (the base URL is the scheme, host, and actual port, without the API path):

   ```powershell
   $apiBase = "<ACTUAL_BACKEND_BASE_URL>"
   Invoke-RestMethod -Uri "$apiBase/api/v1/categories"
   ```

   Expect a JSON array with `name` and `image` strings for each category. `discount` is an optional string; the seeded row with a null `discount_text` should omit the `discount` property. A successful empty array is allowed by the contract, but a newly applied migration should contain the seed rows.

3. Configure the frontend's Vite variable in `frontend\.env.local` (do not commit credentials or secrets there):

   ```dotenv
   VITE_API_BASE_URL=<ACTUAL_BACKEND_BASE_URL>
   ```

   This is the exact variable read by `frontend/src/api/axiosClient.ts`; `shopByCategoryApi` appends `/api/v1/categories`. Use the same actual base URL from the API output, then start Vite from the frontend directory:

   ```powershell
   Set-Location .\frontend
   npm run dev
   ```

   Open the URL printed by Vite and verify the category cards and images load. If the browser reports a cross-origin (CORS) error, note that the current API `Program.cs` does not configure a CORS policy; resolving that is a separate API configuration change. Also verify that every returned image URL/path is reachable by the browser.

## Verification status

Backend build and all 5 backend tests passed; the frontend production build passed. No live PostgreSQL connection was configured, so the migration, live API request, and browser card/image flow have **not** been verified. The EF command prerequisites noted above are also absent in the current repository/environment.
