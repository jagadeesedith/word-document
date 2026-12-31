# Professional Word Editor V2 — foundation prototype
Run `npm install`, then `npm run dev`. Run `npm run build` to type-check and build. Copy `.env.example` to `.env` and configure your Supabase project and Google OAuth provider for optional sign-in. No cloud document storage is implemented yet.

Implemented in source: React/Tiptap editing, DOCX/TXT import, paste text, basic numbered heading detection for pasted text, default formatting CSS, DOCX export, browser print PDF, local single-draft recovery, outline, zoom, tables, images, undo/redo, bold/italic, alignment, basic comparison and structure counts. Imported DOCX headings are retained rather than guessed. 

Limitations: not a full 88-feature implementation. No real on-screen pagination, PDF import, TOC, page numbers, batch processing, quality score, custom templates, collaboration, cloud storage, sharing, or version history yet. DOCX export is basic: images use fixed dimensions, complex Word formatting and list semantics are not preserved, manual alignment is not exported, and PDF/Word parity is unverified. Automatic formatting removes inline styles on paragraphs/headings but does not fully normalize nested marks. Do not use on irreplaceable documents without keeping originals. No runtime/build verification performed unless stated separately.

## Phase 2 update
Conservative rule-based heading recognition, existing heading preservation, formatting override cleanup and live structural review. Short ambiguous lines are flagged rather than automatically promoted. Blank paragraphs outside tables/lists are removed; wording is not rewritten. The formatter does not yet implement real pagination, complete whitespace normalization, or full DOCX fidelity. Review imported documents manually. Dependencies/build/browser execution have not been verified in this environment.

## V2.2 — Phase 3
Page preview is separate from the continuous editor. Use Insert page break in editing mode, then Page preview. Layout settings persist locally and are passed to Word export. PDF uses the preview and browser print; disable browser headers/footers and use 100% scale. Page preview groups whole top-level blocks; long paragraphs, large images and tables may overflow rather than split. Word pagination is independent. Page borders are preview/PDF only. Browser and npm build have not been verified in this environment.

## Phase 4 (2.3)
- DOCX, TXT and text-based PDF import; PDF.js worker bundled locally.
- Batch conversion to DOCX ZIP with per-file warnings and failures.
- Embedded image aspect ratio and page bounds preserved in DOCX; table spans exported.
- Explicit PDF preview before browser print/save as PDF.
- PDF extraction is text only, not OCR or layout reconstruction. Complex DOCX structures may be lost during Mammoth conversion. Word and browser pagination may differ. Review batch report and exported documents. No direct PDF file generator.

## Phase 5 (2.4.0)
Smart document structure panel: generate/refresh a static contents list, chapter and subsection numbering, figure/table labels, editable cover details and reference hanging indents. Outline excludes generated front matter. Generated number marks distinguish inserted numbering from original text. Contents list has no page numbers or live Word fields; existing author numbering is retained. Captions are placeholders, not inferred descriptions. Refresh explicitly after edits. Cover settings are not separately persisted; generated content is saved. Preview and Word pagination may differ. No dependency build or browser test performed.

## Phase 6 (2.5.0)
Quality panel: seven weighted checks (font, hierarchy, alignment, margins, spacing, image/table overflow), score and fix action. Overflow uses rendered dimensions and is approximate, especially with zoom and page preview. Fix does not split tables or infer missing headings reliably. Nine layout presets retain required typography; some intentionally vary margins/header/border. Sample DOCX extraction reads final-section margins/orientation only, not full style definitions. Custom layout templates persist in IndexedDB. The selected template is not persisted separately. Browser and Word output require manual testing. Test by importing a DOCX, applying each preset, changing alignment/margins, running fixes, saving/reloading a custom template, and comparing exports. 

## Phase 7 (2.6) — cloud workspace
1. Create a Supabase project. Run `supabase/schema.sql` once in SQL Editor (fresh schema; policies/triggers are not rerunnable).
2. Copy `.env.example` to `.env`, set project URL and public anon key. Never use service role key in Vite.
3. Configure Google OAuth credentials in Google Cloud; add Supabase's callback URL shown in Authentication > Providers > Google to authorized redirect URIs. Enable Google provider in Supabase. Set Site URL and allowed redirect URLs to your app origin (e.g. http://localhost:5173).
4. Run npm install and npm run dev. Sign in, save current document as new cloud document, open documents from workspace. Autosave is debounced; conflicts require manual reopen or save copy. Version restore loads editor first, then Save now commits a new revision. Local recovery is per account/document, but the pre-existing general local draft is shared within the browser profile; use separate browser profiles on shared computers. Local data is not encrypted. No background sync when app closed; offline changes can be recovered locally and manually saved after reconnecting. Every successful cloud update creates a full snapshot, so storage grows. Deleting a document deletes its history.
5. Test with two separate accounts: verify each cannot read/update/delete the other's documents or read versions. Test two tabs editing the same revision, offline recovery, sign-out, and version restore. Live Supabase and browser tests not performed here.

## Phase 8 — sharing (2.7)
For an existing Phase 7 database run only `supabase/sharing.sql`; for a fresh database run `schema.sql` first. Owners create bearer links from the cloud panel. View links require no login; edit links require Google login and explicit redemption. Anyone holding a link can view its current contents; do not share sensitive documents indiscriminately. Revocation or downgrade removes edit access through that link (other active grants remain valid). Previously downloaded content cannot be recalled. Public preview polls every five seconds. Authenticated editors subscribe to Supabase document updates and poll as fallback; clean drafts receive updates, dirty drafts report conflicts. This is revision-based collaboration, not character-level merging. Version history and deletion remain owner-only. OAuth redirect must allow the app path. No live database/browser verification has been performed. Test with two separate accounts and an anonymous browser before deployment.

## V3.0 release candidate
See RELEASE.md and FEATURE-AUDIT.md for deployment instructions, audit and outstanding verification.

## V3.1 beginner homepage
Default route now opens a simple upload/paste, automatic format, review and download flow. Advanced editor remains available; shared links bypass homepage. CSS animation is illustrative and supports pause and reduced motion. Beginner results are held in memory until downloaded or opened in advanced editor.

## V4.0 — three input workflows
Images (up to 20, English or Tamil + English), pasted text, and DOCX. OCR runs in the browser with Tesseract.js and requires internet for initial language/worker assets. Review extracted text before formatting; reorder images using the up button. Duplicate content, phone UI removal and OCR paragraph reconstruction are manual in this release. The advanced editor is retained. Run npm install, npm test, npm run build and npm run dev. Browser and OCR accuracy are not verified.

## V5 screenshot cleanup
The local heuristic engine removes common screenshot UI lines, joins wrapped lines, and sorts contiguous numbered sections while selecting a likely complete duplicate. Review remains mandatory: it does not use vision AI or correct arbitrary OCR errors, and may misclassify headings or discard meaningful repeated sections. The supplied OCR regression fixture tests ordering and interface cleanup, not image recognition. Word import preserves its existing HTML structure. No external AI API is configured.

## V5.1 UI refresh
Isolates the welcome page from the global editor grid, improves responsive cards, animation containment, upload and preview styling. Conversion engine unchanged.

## V5.3 — Save as PDF
All three simple conversion methods now offer Save as PDF beside Download Word. A separate print view opens; choose Save as PDF in the browser print dialog. It excludes website controls and ads. Browser pagination may differ from Word; custom headers, footers, page numbers and borders are not reproduced by this new print view. Existing advanced page preview remains available.

## 5.4 Sample Document
First homepage card: choose a DOCX sample, paste text or upload DOCX content, align, then export Word or print PDF. Extracts final section page dimensions/margins and Normal/Heading 1–3 paragraph styles (including basic inheritance and first matching paragraph overrides). Missing or unsupported settings use defaults. PDF samples, theme font resolution, complex numbering, borders, headers/footers, exact pagination and arbitrary custom styles are not implemented. Preview is approximate. Advanced editor is disabled in sample mode to prevent losing the profile. Fixed reported querySelector TypeScript mismatch.
