# Platform Login Changes - pms-nextjs

Generated: 2026-03-06

## Git Changed Files

### Modified
- `app/[[...slug]]/page.tsx`
- `app/providers.tsx`
- `hooks/useLogin.ts`
- `hooks/useLogout.ts`
- `legacy-bridge/index.ts`
- `proxy.ts`
- `themes/nifty/components/view/primary-sidebar/NavItem.tsx`
- `themes/nifty/components/view/primary-sidebar/NavSubmenulist.tsx`

### Added
- `hooks/useAutoLogin.ts`
- `legacy-bridge/crypto.ts`
- `legacy-bridge/platform-links.ts`

## What These Changes Do

- Added background token auto-login flow when arriving from Yii.
- Updated routing guard flow to allow token-based entry and silent auth setup.
- Reused login-session setup logic so token login behaves like normal app login state.
- Added legacy bridge crypto/link helpers for building platform switch URLs.
- Disabled forced cross-platform logout polling so Yii logout does not auto-logout Next.js.

## Notes

- This file documents current working-tree changes only (`git status --short`).
- It does not include already committed history.
