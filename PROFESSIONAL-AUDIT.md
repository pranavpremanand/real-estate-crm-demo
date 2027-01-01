# Landmark Professional feature audit

₹24,999 · Introductory offer ₹19,999 · Frontend demo

Baseline reviewed against the local Next.js 16.5.3 application before implementation. Working denotes an existing workflow verified in this project. The baseline suite stopped on an outdated button label. Retesting with the current labels passed before integrating the new UI. Codes refer to the browser scenarios in the verification report.

| Feature | Original status | Change | Verification |
|---|---|---|---|
| Branded responsive home, About, Services, Contact, Privacy and Sell pages | Working | Retain routes, visual system and motion | Passed - Layout and motion |
| Listings, detail, search, advanced filters and gallery | Working | Add entry point for general requirements | Passed - B, layout, smoke |
| Basic SEO | Incomplete | Add description and keep admin out of search | Passed - Metadata |
| Listing enquiry | Working | Keep listing reference independent of preferences | Passed - B |
| General requirements, structured preferences and editing | Missing | Shared public and CRM fields | Passed - A, C |
| Seller form and pending review | Working | Preserve two steps and private seller relationship | Passed - D, J |
| Click-to-call, WhatsApp and agency contact | Incomplete | Configured destinations and explicit demo previews | Passed - H, J |
| Property grid, create, edit, pricing, specifications, photos and deletion | Working | Surface buyer matches and clean deleted references | Passed - D, F, interactions |
| Publish, unpublish and availability | Incomplete | Clarify save vs publish, recalculate matches | Passed - D, F |
| Approval, rejection and draft conversion | Incomplete | Guard duplicate approvals and separate publication | Passed - D, J |
| Buyer and seller leads, search, filters, details, statuses, notes and history | Working | Integrate requirements and contact activity | Passed - A–C, G–I |
| Exact two-way matching, shortlisting and sharing | Missing | Derived rules, stable IDs and message templates | Passed - A–H, rules |
| Email composition, validation and history | Missing | Simulated composer | Passed - H |
| Scheduling, agenda filters, rescheduling and completion | Working | Keep custom date and time controls | Passed - I, interactions |
| Reminder preview and automatic simulation | Incomplete | Derive reminder state against local time | Passed - I |
| Active leads, buyer/seller split, enquiries, listings, today, pending, statuses and conversion | Working | Retain live counts | Passed - G, I, smoke |
| Overdue total | Missing | Show count in the due list | Passed - I |
| Admin navigation, settings, owner email, demo reset and persistence | Working | Extend seed and tolerate absent fields | Passed - I, K, layout |
| Validation and failure feedback | Incomplete | Validate budgets and simulated email | Passed - A, H |
| Production delivery, hosted storage, authentication, paid services and Premium modules | Out of scope | None | Scope review |


## How to demonstrate matching

- Open **Find me a property** on the listings page, or use **Share your requirements** on Contact. Select Buy or Rent, any number of types and cities, optional numeric limits, furnishing and notes. An empty list accepts all choices. Additional notes are shown for review and never scored.
- A property-specific enquiry keeps the original listing and message. Confirm broader criteria separately under **Leads → buyer → Edit requirements**. The same editor works for manually entered and older leads. Nothing is inferred from their free-text budgets.
- **Matching Properties** uses the exact count. The title opens the public listing. The bookmark adds or removes the property's ID on the lead. Open **Shortlist** to see changed preferences and availability. Removing a listing cleans up the saved IDs. Saving a shortlist never changes the lead stage.
- **Properties → Edit** shows **Matching Buyers** for the saved, published listing. Contact actions prefill property details and a link. Editing a listing takes effect on save. Drafts created through seller approval need a separate publish action. Neither action counts a conversion.
- The same predicate in [matching.ts](src/matching.ts) powers both directions. It checks live publication, purpose, normalized type and location, inclusive rupee prices (monthly rent), bedrooms, bathrooms, built-up square feet, land in cents and furnishing. With multiple choices any selected city and any selected type are valid. All applicable specified conditions must pass. Missing required facts fail. Plots ignore building criteria, commercial spaces ignore bedrooms and home furnishing, and apartments ignore land. There are no approximate suggestions or invented scores.
- New matches derive from the current snapshot, including storage changes from other tabs. Only the shortlist persists. Converted, lost, archived and seller leads do not appear in reverse results. The conversion percentage uses converted non-archived leads divided by all non-archived leads, rounded to a whole percent, with zero for an empty cohort.

## Verification scenarios

| Scenario | Browser verification |
|---|---|
| A | Reject reversed budget bounds, hide bedroom inputs for a plot, submit a villa request, search the buyer list and verify one match. |
| B | Enquire on a property, verify association and missing preferences, confirm villa requirements and check results. |
| C | Change budget and location, check recalculation and reload. |
| D | Submit a seller listing, inspect the pending record, approve a draft, verify public exclusion, publish and verify matches on both sides. Update the price and re-check. Test rejection independently. |
| E | Add, reload, remove and re-add a bookmark. Check changed preferences and deletion cleanup. |
| F | Mark sold, restore, unpublish and republish. Inspect the saved sold label. |
| G | Convert a buyer, verify reverse count and dashboard percentage. Automated rules also cover lost and archived buyers. |
| H | Inspect dialler and WhatsApp destinations without following them, check the listing URL, reject invalid email, simulate and reload outgoing activity. |
| I | Save the reminder recipient, inspect upcoming and overdue lists, schedule for today, check dashboard and preview, reschedule and complete, then reload. |
| J | Verify the public field allowlist, agency number and seller contact exclusion. Keep contact data in the seller lead and internal notes in the submission. |
| K | Reset twice in an isolated test profile and verify 12 leads, 13 listings, six follow-ups, two submissions and Maya's four matches. |

## Demo boundaries

No backend, authentication, external matching engine, live email delivery, scheduled job or Premium module was added. Client-side storage is inspectable by anyone with browser access. Use fictional data only. Public fields are selected explicitly and known seller contacts are redacted from listing copy. The agency must still review text and photographs for private information before publication. A production system must enforce access and sanitize responses on the server.

The email composer validates and stores a simulated activity. Reminder state is calculated locally at the scheduled time while the app is open and on next load. Phone and WhatsApp links can open external apps after user action. Tests inspect the links without contacting anyone. URLs use the current site origin. Newly created listings exist only in that browser's demo store, so a different device will not receive the saved record.

The audit covers the local project. No deployment or reset of the user's stored demo was performed.

## Final verification

- Production build and separate TypeScript check passed with Next.js 16.5.3 and Node 24.21.0. No lint command is configured. Git whitespace validation passed.
- The full `npm test` run passed against the local production server. It includes 15 Node matching tests, the mobile CRM workflow, interactions, Professional scenarios, public motion, page layout and matching layout. Playwright used Microsoft Edge.
- All scenarios A–K above passed. Additional checks confirmed a legacy lead without requirements retained its history, a change in another tab refreshed matches, admin metadata excluded indexing, and seller status, inventory search and image removal worked.
- The matching layout suite checked 11 screens and dialog states at 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900 and 1920×1080. No horizontal overflow or out-of-viewport dialogs were detected in those checks. These were browser viewport tests. Physical devices and other browser engines were not tested.

## Captures

| View | 390px | 1280px | 1366px |
|---|---|---|---|
| Matching properties | [View](docs/professional/buyer390.jpg) | [View](docs/professional/buyer1280.jpg) | [View](docs/professional/buyer1366.jpg) |
| Matching buyers | [View](docs/professional/reverse390.jpg) | [View](docs/professional/reverse1280.jpg) | [View](docs/professional/reverse1366.jpg) |
| Edit preferences | [View](docs/professional/requirements390.jpg) | [View](docs/professional/requirements1280.jpg) | [View](docs/professional/requirements1366.jpg) |
| Email composer | [View](docs/professional/composer390.jpg) | [View](docs/professional/composer1280.jpg) | [View](docs/professional/composer1366.jpg) |
