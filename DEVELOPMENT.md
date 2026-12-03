# Development

Node.js 24 is required.

    npm install
    npm run validate
    npm run dev

Open http://localhost:3000. Build with npm run build; deploy by importing the GitHub repository in Vercel (Next.js preset, Node.js 24, no environment variables).

The UI uses Tailwind CSS v4 and custom components with beUI-compatible semantic theme tokens. The beUI registry source could not be retrieved during initial implementation, so actual registry components are not yet integrated. The UI reads data/offers.json at build time. No database, account or blog. The default tab displays published/current offers; use All offers to see the entire catalog. Country filtering only matches explicitly listed markets. Unknown coverage, prices and deadlines remain unknown. English source notes and original campaign names are retained in both locales.

CI validates the catalog, checks TypeScript, and builds the application. No lockfile was generated in the initial connector-only commit; generate and commit package-lock.json from a successful install before switching CI to npm ci.
