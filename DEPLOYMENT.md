# Deployment guide

This repository contains a prebuilt static ChatBee AI frontend (root `index.html`, asset manifest, CSS/JS and worker assets). The Cloudflare Pages build runs in browser-only BYOK mode; account-backed server features are provided by the separate Express source repository.

## Proposed Pages project and hostname
- Project: `nova-chatbee-ai`
- Hostname: `chatbee-ai.apps.novacode.win`
- Build output: repository root (prebuilt assets)

## Release checks
- Confirm all files referenced by `index.html` and `asset-manifest.json` are present.
- Confirm the static build does not set `window.AUTH_PROVIDER`; this keeps account/session polling disabled when the Express API is not deployed.
- Verify worker asset paths and browser console/network behavior.
- Review the configured authentication provider and API endpoints; do not expose API secrets in the client bundle.
- Run a production smoke test against the intended backend before attaching the custom domain.

## GitHub Actions secrets
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_ZONE_ID`.


## Automated release

The GitHub Actions workflow validates every manifest asset and entrypoint, prepares a clean `dist/` directory with Node.js, excludes source maps and repository-only files, and uploads a one-day deployment artifact. The central [NOVA Fleet companion deployment workflow](https://github.com/ebk1996/nova-fleet/blob/main/.github/workflows/deploy-nova-companions.yml) deploys the validated artifact to the `nova-chatbee-ai` Cloudflare Pages project and attaches `chatbee-ai.apps.novacode.win` using the shared NOVA Cloudflare credentials.

Configure the repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` with a token scoped to Pages project deployment and custom-domain management. This repository contains the static frontend and packaging validation only. The canonical production release path is the NOVA Fleet companion deployment workflow, which validates and deploys the selected source branch using the shared Cloudflare credentials.

The static Pages artifact intentionally does not set `window.AUTH_PROVIDER`, so it runs browser-only BYOK mode and does not start Express-backed session or Yjs sync polling. The original Express `/chatapi/*` routes, account sessions, cloud sync, share links and server-side provider proxies remain available in the separate self-hosted edition in `chatbee_ai`; deploy that API separately before enabling server-backed authentication or synchronization.
