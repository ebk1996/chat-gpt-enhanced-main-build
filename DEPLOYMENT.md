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
