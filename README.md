# Landmark

Mobile-first Kerala real estate demo for CodeCrest Studio. Next.js App Router, React, TypeScript, Tailwind CSS 4, GSAP ScrollTrigger and Lenis. No backend or account required.

## Run locally

Use Node 24 and run `npm ci`, then `npm run dev`. For production use `npm run build` and `npm start`. Both modes default to http://localhost:3000. To reopen data from the previous local preview, use `npm start -- -H 127.0.0.1 -p 4173` after building and visit http://127.0.0.1:4173. Keep the public site and CRM in the same browser profile and on the same origin.

## Client walkthrough

1. Open /admin/settings and reset demo data before presenting if you need fresh dates. Reset replaces all local edits and uploads after confirmation.
2. Search for a villa in Manjeri on /. Open The Courtyard Residence, enquire with fictional details and follow the demo leads link.
3. Open the buyer, choose Contacted, add a note and schedule a follow-up today. Check /admin and open the reminder preview from Follow-ups.
4. Open /sell and submit a property. In /admin/submissions review the submission and approve it. Open the draft, choose Published and save. Check /properties for the new listing.
5. On /contact share buyer preferences. Open that buyer in Leads and try Edit requirements, shortlisting and the demo email composer.
6. On fresh sample data, open Maya Nair for four exact matches, Faisal Rahman for a budget exclusion, Riya George for rentals and Sameer K for a plot. Edit Olive Grove Villa to see both matching buyers. Mark it sold and inspect a saved shortlist.
7. Reset only in a disposable demo profile. See [the Professional audit](PROFESSIONAL-AUDIT.md) for the verification report.

## Scope

Data, including compressed image previews, is stored in localStorage under landmark-v1. Browser quotas apply. Use sample details only. Anyone with access to the profile can open the dashboard. Email and reminders are simulated locally. Phone and WhatsApp links can open external apps. Do not proceed with real calls or messages during a demonstration. Google Maps and WhatsApp use external services.

Photo sources and license links are in PHOTO-LICENSES.md. Gallery images illustrate property styles. The fictional names, addresses, team and prices do not identify the photographed properties. Fonts are distributed locally through Fontsource.

## Verification

With the production server running on localhost port 3000, run `npm test`. For the standalone matching rules use `node --test matching.test.mjs`. Set the URL environment variable for a different origin. Tests use isolated Microsoft Edge profiles via Playwright. Layout screenshots go to test-results. The layout test stubs the Google Maps iframe. The motion check loads the real embed.

Use `node profile.mjs` to sample desktop wheel momentum, offscreen animations and mobile behavior. For another origin pass the URL as the first argument.
