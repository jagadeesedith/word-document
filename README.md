# WordMaker — College project edition

A fresh static website. No paid AI, backend, database, API key, npm install, or build step. Files are processed in the browser. The included docx and PDF.js libraries are local and have their licenses included. No private sample text or pictures are distributed.

## Run locally
Install Python 3 if needed. Open a terminal in this folder and run:
```sh
python -m http.server 8000
```
Open http://localhost:8000. On Windows you can also run START-LOCAL.bat. Python is only a local testing server; no Python hosting is required. Do not double-click index.html: browser module and PDF worker security requires HTTP.

## Publish
Upload the **contents** of this folder to a static web host (e.g. GitHub Pages). In an existing GitHub repository, back up old files before replacing them. Ensure index.html is at the published root and include vendor/. No build command is needed. Public repository contents do not contain the private sample. Static hosting availability and limits depend on the provider.

## Fixed template 
- A4 portrait (210 × 297 mm), Times New Roman
- Main title/chapter: 16 pt, bold, centered
- Heading: 14 pt, bold, left aligned
- Subheading: 12 pt, bold, justified
- Body: 12 pt, justified, half-inch first-line indent
- 1.5 line spacing; margins: top/bottom/left 1 inch, right 0.75 inch
- New chapters start on new pages; automatic Word page numbers centered at the foot
- Tables: 12 pt, grid border, bold first row, repeat first row and avoid row split

The source sample used inconsistent effective margins (section left ~0.59in and right ~0.393in plus paragraph indents), converted-page sections, and several different styles. Normalization deliberately follows the owner's explicit earlier dimensions instead of copying these artifacts. A sample can include multiple tables with different visual formatting; this app uses one standard table style.

## Workflows
Paste content, upload .docx or upload text-based PDF. Press Format my document. Use Correct headings if a rule guessed incorrectly. Download editable Word or Save as PDF (browser print dialog, select Save as PDF, disable browser headers/footers). Word has true pagination. Web preview is continuous, and browser PDF pagination may differ from Word. Word page numbers are dynamic; the print stylesheet requests a centered page counter, supported only in browsers with CSS page-margin box support. 

Text and DOCX tables are recognized and standardized. PDF is text extraction, not a PDF layout reconstruction engine; scanned/image-only PDF is rejected rather than silently producing an empty document. Complex Word tables, footnotes, embedded objects, original captions/numbering conventions, equations, text boxes, and some images may require manual repair. This is a heuristic formatter, not an AI writing tool. It never intentionally rewrites wording but normalizes whitespace, removes Markdown structural markers and converts some list markers. No guarantee of exact classification for every possible document. Input file max 25MB; PDF max 180 pages.

## Advertising
The existing AdSense publisher script and root ads.txt have been imported. Ad serving still depends on account/site approval, consent settings and AdSense dashboard configuration. See ADSENSE.md. No paid services are required for the core formatter.

## Advertising correction
The public homepage contains the onboarding and optional advertising controls. The separate editor.html contains the original formatting workflow and no ad scripts. See AD-INTEGRATION.md for the deployment and testing instructions. Start formatting and Try with sample text open the editor directly.
