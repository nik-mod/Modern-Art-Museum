# FORMA — Museum of Modern Art

FORMA is a fictional museum site built with React, TypeScript, Vite, and Supabase. It includes the winter exhibition programme, a browsable collection, and visitor information.

```sh
npm ci
npm run dev
```

`npm run build` checks TypeScript and pre-renders each route as static HTML in `dist`, including a custom `404.html`. Use `npm run preview` to check directory routing and HTTP 404 responses locally. Deploy only `dist`. Configure the host to serve the directory indexes, retain the real HTTP 404 status when serving `404.html`, and preserve query strings when redirecting to a canonical URL. A catch-all rewrite to the homepage breaks these checks.

## Supabase setup

For a new Supabase project, apply the migrations in `supabase/migrations` through a linked Supabase CLI. Copy `.env.example` to `.env.local` and fill in the project HTTPS origin and publishable key. Set those same variables in the hosting environment before building. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are available to browser code.

The three forms save ticket requests, newsletter signups, and contact enquiries. Ticket requests are pending records. Payment, ticket issuance, and email delivery require separate integrations. The public API can create records through the three RPCs, and the saved data is available to project admins in Supabase.

The form RPCs keep their existing request format. Each endpoint allows up to 120 submissions per 10 minutes across all callers, 12 per 10 minutes per Cloudflare client network when the gateway supplies it, and three per hour per normalized email address. Contact also limits repeated normalized message text to five per hour. A hidden form field catches submissions that fill it, and the API returns HTTP 429 with `Retry-After` for exceeded quotas. Rate counters use salted hashes and are pruned in bounded batches as traffic arrives. The limits apply at the database, after request parsing and input validation.

## Production security headers

The build inserts a Content Security Policy into each HTML page and generates `dist/_headers` for static hosts that support that format, including Cloudflare Pages and Netlify. Vite preview sends the same response headers with HSTS omitted for local HTTP. On other hosts, configure the response headers from `dist/_headers` in the host settings. Verify the live HTTPS responses, especially the HTTP CSP with `frame-ancestors`, HSTS, and the application’s deep links. The policy permits inline style attributes for GSAP and allows the single inline hero script by hash. Native HTML form navigation is blocked. The forms require JavaScript and submit by HTTPS POST to the configured Supabase origin.

For a public demo build, set `FORMA_PUBLIC_DEMO=1` in the build environment. All form inputs are disabled and the build omits the Supabase origin and key. For a standalone Vercel deployment, `node scripts/vercel-config.mjs` generates `vercel.json` from the built routes and security headers. Place it alongside `dist` in the deployment root.

## Artwork sources

- Johannes Vermeer, *Girl with a Pearl Earring*, c. 1665. Mauritshuis, public domain. The homepage uses a masked detail, and the collection and exhibition show the full canvas. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg)
- Rembrandt van Rijn, *Old Man with a Gold Chain*, c. 1631. Art Institute of Chicago, public domain. The ticket shows a detail. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rembrandt_Harmenszoon_van_Rijn_-_Old_Man_with_a_Gold_Chain_-_1922.4467_-_Art_Institute_of_Chicago.jpg)
- Claude Monet, *Water Lilies*, 1906. Art Institute of Chicago, CC0. The homepage brushwork study shows a detail of the painting. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Claude_Monet_-_Water_Lilies_-_1933.1157_-_Art_Institute_of_Chicago.jpg)
- Odilon Redon, *Closed Eyes*, 1890. Musée d’Orsay, public domain. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Redon.yeux-clos.jpg)
- Paul Cézanne, *Still Life with Apples and Peaches*, c. 1905. Public domain. [National Gallery of Art](https://www.nga.gov/artworks/45986-still-life-apples-and-peaches)
- Katsushika Hokusai, *Under the Wave off Kanagawa*, c. 1830–32. Open Access, CC0. [The Metropolitan Museum of Art](https://www.metmuseum.org/art/collection/search/45434)
- Andy Li, *Stairway in Stedelijk Museum Amsterdam*, 2024. CC0. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stairway_in_Stedelijk_Museum_Amsterdam_2024-12-04.jpg)
