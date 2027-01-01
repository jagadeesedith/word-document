# Adsterra integration correction

The previous version wrapped the provider script in additional sandboxed frames. The supplied diagnostics showed a successful script response but no registered async container. This release uses the original supplied atOptions/script pair in the public page body, without a custom iframe.

- 728×90 for wide screens, 320×50 for suitable mobile screens, 300×250 footer when it fits.
- Optional Adsterra ads load only after the visitor allows them; the choice applies for the current tab/session. Selecting Stop optional ads removes consent and reloads the homepage. The site's other functionality never requires consent.
- The document editor is now editor.html, reached through Start formatting or Try with sample text. It includes no advertising scripts. Do not add third-party advertising scripts to editor.html.
- Existing AdSense publisher code and root ads.txt are unchanged. The optional Adsterra switch does not control Google consent.
- This correction does not create fake impressions, test clicks, or automatic ad refreshes.

This standardizes the embedding method, but the network decides whether a live creative is available. Ad blocking, browser restrictions, slow connections, site/domain settings, and available inventory can still affect delivery. The provider's script is third-party code running on the public page; do not treat it as a security sandbox or promise that it cannot open redirects/popups. Review ad quality, consent, and age-appropriate policies before enabling ads, especially for students. Turn off Adsterra via ad-config.js if needed.

## Deploy
Replace the website files in the existing Git repository with these files. Delete obsolete ad-frames/ and ad-test.html. No npm build, Python server or new backend is required for production. Commit and push to the existing branch. After your static host publishes, confirm the deployment is current and try the home page once with optional ads. Do not click your own ads. If ad delivery is still blank, ask Adsterra support to verify the supplied placement IDs against the production domain rather than repeatedly modifying the script.

Reference: https://adsterra.com/blog/how-banner-ads-make-money/
