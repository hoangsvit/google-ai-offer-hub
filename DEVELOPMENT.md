# Development

Node.js 24 is required.

    npm ci
    npm run validate
    npm run dev

Open http://localhost:3000. Build with npm run build; deploy by importing the GitHub repository in Vercel (Next.js preset, Node.js 24, no environment variables).

The UI uses Tailwind CSS v4 and custom components with beUI-compatible semantic theme tokens. The beUI registry source could not be retrieved during initial implementation, so actual registry components are not yet integrated. The UI reads data/offers.json on the server. Language and theme cookies are used to render the correct initial HTML; first visits respect the system theme before paint. This makes the Next.js route dynamically rendered rather than static-exportable. No database, account or blog. The default tab displays published/current offers; use All offers to see the entire catalog. Country filtering only matches explicitly listed markets. Unknown coverage, prices and deadlines remain unknown. English source notes and original campaign names are retained in both locales.

CI validates the catalog, runs regression tests, checks TypeScript, and builds the application with npm ci. A temporary branch-only workflow creates the initial package-lock.json using Node.js 24; remove that workflow and the temporary CI fallback after the lockfile is committed.
