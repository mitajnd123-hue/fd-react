# Switch Bridge Architecture

## Purpose

This document defines the centralized switching flow between Next.js and Yii.

Primary goal: keep all bridge/switch behavior in one place so it can be disabled, changed, or removed with minimal code impact.

## Centralized Bridge Location

All centralized switch logic now lives in:

- `legacy-bridge/switchBridge.ts`

It is re-exported from:

- `legacy-bridge/index.ts`

## Folder Structure Overview

Bridge-related structure:

- `legacy-bridge/config.ts`
  - Yii module list and migrated-path exclusions.
- `legacy-bridge/utils.ts`
  - Base helpers for legacy path checks and cookie sync.
- `legacy-bridge/crypto.ts`
  - Switch token encryption/decryption.
- `legacy-bridge/switch-links.ts`
  - Tokenized Next.js -> Yii switch URL builders.
- `legacy-bridge/switchBridge.ts`
  - Centralized public API used by the app.
- `legacy-bridge/index.ts`
  - Single entry point for importing bridge APIs.

## Bridge API (Single Integration Surface)

`legacy-bridge/switchBridge.ts` exposes the app-level bridge API:

- `isSwitchBridgeEnabled()`
  - Central feature toggle (`SWITCH_TO_YII_ENABLED=false` disables bridge behavior).
- `getYiiBaseUrl()`
  - Reads Yii base URL from `BACKEND_URL`.
- `isYiiLegacyPath(path)`
  - Centralized path classification for Yii-routed modules.
- `buildYiiUrl(path, search?)`
  - Builds complete Yii destination URL.
- `buildYiiAutoLoginUrl({ redirectPath, user, accessToken, refreshToken })`
  - Builds tokenized Next.js -> Yii switch URL for auto-login.
- `redirectToYii(path)`
  - Browser redirect helper for client-side failover.
- `syncSwitchBridgeAuth(accessToken)`
  - Central auth-cookie bridge sync.
- `decodeIncomingSwitchToken(token)`
  - Centralized Yii -> Next.js token decode entry.

## Files That Call the Centralized Bridge Module

All active callers now use `@/legacy-bridge` (centralized surface):

- `proxy.ts`
  - Uses `isYiiLegacyPath` and `buildYiiUrl` for middleware-level redirects.
- `app/[[...slug]]/page.tsx`
  - Uses `isYiiLegacyPath` and `redirectToYii` for client-side failover when route is missing in Next.js.
- `themes/nifty/components/view/primary-sidebar/navHelpers.ts`
  - Uses `buildYiiAutoLoginUrl` for menu links switching to Yii.
- `themes/nifty/components/view/primary-sidebar/NavItem.tsx`
  - Uses `isYiiLegacyPath` to decide external (Yii) navigation.
- `themes/nifty/components/view/primary-sidebar/NavigationItem.tsx`
  - Uses `isYiiLegacyPath` while recursively flagging Yii subitems.
- `hooks/useAutoLogin.ts`
  - Uses `decodeIncomingSwitchToken` for Yii -> Next.js incoming token flow.
- `utils/auth.ts`
  - Uses `syncSwitchBridgeAuth` when syncing auth cookies.
- `hooks/useLogout.ts`
  - Uses `syncSwitchBridgeAuth` on logout and fallback logout cleanup.
- `app/providers.tsx`
  - Uses `syncSwitchBridgeAuth` on cross-tab logout handling.

## Complete Switching Flow

### Next.js -> Yii

1. User clicks a sidebar item that points to a Yii module/path.
2. Navigation helpers call `buildYiiAutoLoginUrl(...)` from `switchBridge.ts`.
3. Bridge creates a secure switch token (via underlying crypto/link helpers).
4. Browser navigates to Yii `/switch/login?...` endpoint.
5. Yii validates token, creates/refreshes Yii session, then redirects to requested Yii path.

### Yii -> Next.js

1. Yii sends user to a Next.js URL with `?token=...`.
2. `hooks/useAutoLogin.ts` reads token and calls `decodeIncomingSwitchToken(...)` from `switchBridge.ts`.
3. If token is valid and within TTL, Next.js stores session/auth state.
4. Next.js hydrates profile and removes token from URL.
5. User remains inside authenticated Next.js app flow.

### Middleware/Failover (Next.js route -> Yii route)

1. Incoming request enters `proxy.ts`.
2. `isYiiLegacyPath(pathname)` decides if path belongs to Yii modules.
3. If true, `buildYiiUrl(pathname, search)` builds destination.
4. Middleware issues redirect to Yii.

### Dynamic Route Failover (Client side)

1. Catch-all page does route resolution.
2. If route is not found in Next.js, it checks `isYiiLegacyPath(path)`.
3. If true, `redirectToYii(path)` sends browser to Yii.
4. Otherwise Next.js renders local 404.

## Disable/Modify/Remove Strategy

### Disable bridge behavior quickly

Set:

- `SWITCH_TO_YII_ENABLED=false`

Effect:

- `isYiiLegacyPath(...)` returns false.
- `decodeIncomingSwitchToken(...)` returns null.
- Route failover and bridge token handling are effectively turned off from one place.

### Modify Yii URL behavior

Change only:

- `buildYiiUrl(...)` in `legacy-bridge/switchBridge.ts`

### Modify Next.js -> Yii tokenized switching

Change only:

- `buildYiiAutoLoginUrl(...)` in `legacy-bridge/switchBridge.ts`

And, if needed, internals:

- `legacy-bridge/switch-links.ts`
- `legacy-bridge/crypto.ts`

### Remove bridge completely in future

1. Remove bridge call sites listed in this document.
2. Delete `legacy-bridge/switchBridge.ts` and supporting bridge internals.
3. Remove `legacy-bridge` re-exports from `legacy-bridge/index.ts`.
4. Remove bridge env vars and related docs.

Because integrations are now centralized through one module, removal is straightforward and low-risk.

## Developer Notes

- Prefer importing bridge APIs from `@/legacy-bridge` only.
- Do not introduce new direct Yii URL construction in feature files.
- Keep switching decisions (`legacy vs next`) in `switchBridge.ts`.
- Keep token parsing/generation behind bridge APIs to prevent duplicated security logic.
- Maintain backward compatibility by preserving existing legacy helper files until full bridge decommission.
