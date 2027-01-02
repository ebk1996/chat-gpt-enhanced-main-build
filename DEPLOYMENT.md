# ChatBee Cloudflare Pages frontend

This repository contains the prebuilt React frontend. The production application uses the canonical URL:

https://chatbee-ai.apps.novacode.win/

## Same-origin application architecture

- Cloudflare Pages serves the frontend and static assets.
- The Cloudflare Worker deployed from `ebk1996/chatbee_ai` handles only `/chatapi/*` requests on the same hostname and forwards them to the Express Container.
- The HTML shell sets `window.AUTH_PROVIDER="local"` before the React bundle loads. This enables the app's login/session and sync flows against the same-origin API route.
- Do not remove the provider bootstrap or revert the site to browser-only mode while the API Worker is active.

The static Pages site is not the API server. A Pages-only deployment without the `/chatapi/*` Worker leaves login, sessions, chat sync, sharing, and health checks unavailable.

## Release validation

- Validate every manifest asset and entrypoint.
- Require the exact local provider bootstrap in `index.html`.
- Confirm the root frontend and its static assets load.
- Confirm the backend Worker is deployed and `https://chatbee-ai.apps.novacode.win/chatapi/health` returns `{"status":"ok"}` before enabling the frontend provider bootstrap in production.

## Deployment ownership

The canonical Cloudflare Pages project is `nova-chatbee-ai`. The central NOVA Fleet companion deployment workflow publishes this prebuilt artifact. The backend Worker/Container is managed separately in `ebk1996/chatbee_ai`. Keep both deployments on the same canonical hostname and preserve the `/chatapi/*` Worker route.
