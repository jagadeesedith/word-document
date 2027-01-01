# AdSense setup
The original publisher script and ads.txt entry were imported from the supplied repository archive without changing the publisher ID.

- Publisher: ca-pub-1060646694793162
- index.html: original AdSense script in the head.
- ads.txt: copied exactly to the static website root. No build step is needed.

## Before running ads
1. Publish the contents of this folder on your existing AdSense site or add and verify the new site in AdSense.
2. Confirm that /ads.txt is publicly accessible at the actual domain root. A project subdirectory is not the same as the root.
3. Configure required privacy disclosures, consent and age-appropriate advertising for your audience. If the site is child-directed, configure the relevant age treatment and disable personalized advertising for those visitors.
4. In your AdSense dashboard confirm site status, then configure Auto ads if desired. No manual ad units were inserted. Keep ads away from upload, format and download controls; configure placement/exclusions as needed before enabling Auto ads.
5. Do not click your own ads, ask visitors to click ads or use artificial traffic.

The original script is now included, but account approval, ads.txt crawling, consent settings and live ad serving have not been verified. The site owner controls these in AdSense. The formatter still runs locally, with no Python or paid processing API needed in production.
