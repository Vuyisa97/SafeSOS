# SafeSOS Native App

SafeSOS is a native mobile safety prototype for deliberate SOS activation, local emergency history, device location readiness, and honest emergency status.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- `pnpm --filter @workspace/safesos-native run typecheck` — check the Expo app

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Mobile: Expo 57, Expo Router, React Native

## Where things live

- `artifacts/safesos-native/app/index.tsx` — SafeSOS home and active emergency flow
- `artifacts/safesos-native/state/SafeSOSContext.tsx` — local emergency state and AsyncStorage persistence
- `artifacts/safesos-native/app/history.tsx` — device-local emergency history
- `artifacts/safesos-native/app/settings.tsx` — emergency number, location, and discreet-mode preferences
- `artifacts/safesos-native/constants/colors.ts` — app palette

## Architecture decisions

- The first native build is local-first and uses AsyncStorage; it intentionally does not add a backend or third-party dispatch integration.
- SOS requires a three-second press-and-hold followed by a five-second cancellation window.
- Device location is requested only when needed and is reported as unavailable when permission or GPS access fails.
- The call action opens the device phone app but never treats that as proof that a call connected.
- The interface uses GitHub Octicons rather than emoji and avoids unsupported hardware claims.

## Product

- Press and hold to activate an SOS with haptic feedback and a cancellation countdown.
- View active status, current location availability, tracking limitations, and local prototype boundaries.
- Open the configured regional emergency number through the native phone app.
- Persist active alerts and history locally on the device.
- Configure location sharing, regional call number, and discreet mode.

## User preferences

- Do not use emojis in the UI. Use iconography from GitHub's Octicons set.
- Keep emergency-service and background-tracking limitations explicit; do not imply real dispatch or guaranteed delivery.

## Gotchas

- The app uses Expo's native location capability and should be previewed through the Expo workflow rather than a browser-only assumption.
- The API server is not part of the first native build; add server contracts before introducing remote persistence.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
