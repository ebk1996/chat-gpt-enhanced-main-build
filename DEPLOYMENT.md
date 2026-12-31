# Deployment guide

This repository contains a prebuilt static ChatBee AI frontend (root `index.html`, asset manifest, CSS/JS and worker assets). It can be hosted on Cloudflare Pages, but its configured API/auth origin must be verified before public release.

## Proposed Pages project and hostname
- Project: `nova-chatbee-ai`
- Hostname: `chatbee-ai.apps.novacode.win`
- Build output: repository root (prebuilt assets)

## Release checks
- Confirm all files referenced by `index.html` and `asset-manifest.json` are present.
- Verify worker asset paths and browser console/network behavior.
- Review the configured authentication provider and API endpoints; do not expose API secrets in the client bundle.
- Run a production smoke test against the intended backend before attaching the custom domain.

## GitHub Actions secrets
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_ZONE_ID`.


## Automated release

The GitHub Actions workflow validates every manifest asset and entrypoint, prepares a clean `dist/` directory with Node.js, excludes source maps and repository-only files, and uploads a one-day deployment artifact. A push to `main` deploys the validated artifact to the `nova-chatbee-ai` Cloudflare Pages project and attaches `chatbee-ai.apps.novacode.win`.

Configure the repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` with a token scoped to Pages project deployment and custom-domain management. The deploy job is intentionally skipped for pull requests; PRs validate and package only.

The checked-in frontend currently sets `window.AUTH_PROVIDER="local"`. A static Pages deployment alone does not provide the Express `/chatapi/*` backend, database, session, sync or provider-proxy routes. Those server capabilities must be deployed separately before describing the hosted service as a complete multi-user ChatBee service. Users can still use any browser-only BYO-key flow that the frontend supports, but do not publish a claim that server-backed authentication or chat sync is available until the backend is connected and smoke-tested.
