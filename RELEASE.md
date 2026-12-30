# V3.0 release candidate

Source audit, not a production certification. Three static source tests passed. npm install --offline failed (ENOTCACHED); npm run build failed because vite/client was unavailable. Browser and live database tests not run. No lockfile generated.

## Deploy
Use Node 22, npm install, npm test, npm run build. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in hosting environment. Vercel and Netlify configs included. For a fresh database run schema.sql then sharing.sql; existing Phase 8 databases need no schema change. Configure Google OAuth and exact production redirect URL. Never use a service role key in frontend. Review npm audit and commit generated lockfile before deployment.

## Release gate (manual, not executed)
- Import DOCX with tables/images, export and reopen in Word; compare A4 margins and typography.
- Test long paragraphs, oversized tables, scanned PDF warnings, Tamil text, keyboard and mobile.
- Two accounts: verify private documents inaccessible to second account; viewer cannot update; editor cannot delete or change ownership; revoked editor cannot update; anonymous preview only with active token.
- Verify concurrent revision conflict, offline recovery, sign-out, OAuth redirect, version restore, and public preview revocation.
- Try hostile HTML and external image URLs; confirm no scripts or remote images execute. Sanitizer intentionally removes external images and most inline styles, which may reduce fidelity. Embedded WebP is previewable but not supported by DOCX exporter.
- Confirm production build and browser console clean before public deployment.
