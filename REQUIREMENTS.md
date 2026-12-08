# Project requirements

## Scope
Display legitimate Google AI Plus, Pro and Ultra promotions worldwide. No blog, accounts, checkout automation, private redemption codes, or device/eligibility bypasses.

## Frontend
- Next.js, TypeScript, Tailwind CSS, BeUI, Node.js 24; static-friendly Vercel deployment.
- English and Vietnamese; responsive light/dark modes.
- Search across offer, partner, plan and eligible devices.
- Filters: country, plan, partner, duration, status, offer type and eligibility requirements. Unknown country coverage must not be treated as global eligibility.
- Sort by latest verified, newest, duration and redemption deadline.
- Offer cards and detail views: price, subscription duration, storage, purchase requirements, account/student/device eligibility, supported markets, purchase window, redemption deadline, renewal price, official terms and public redemption route.
- Separate archive for expired and closed offers; separate unverified candidates from active offers.
- No articles or blog pages.

## Data quality
- JSON catalog; stable unique IDs, separate campaign versions and markets when their terms differ. Set `added_at` to the actual date first added (Asia/Ho_Chi_Minh); never overwrite it on verification.
- Generate README with `npm run readme` after catalog changes. CI tests enforce deterministic sorting and exact README synchronization.
- Fields: title, partner, plan, storage_gb, duration_months, offer_type, offer_price, original_price, renewal_price, currency, countries, excluded_countries, countries_complete, eligible_devices, purchase_required, payment_required, student_required, new_user_only, minimum_age, verification_method, redemption_method, redemption_limit, auto_renew, family_sharing, starts_at, ends_at, redeem_before, reported_deadline, source_url, terms_url, offer_url, redeem_url, status, last_verified_at, notes, redemption_tested.
- Unknown facts are null; distinguish promotional price from required hardware or membership costs. Never infer redeemability from a live URL.
- Keep source evidence and dates; distinguish a community directory from official terms. Verify local conditions and time zones. Do not claim successful redemption without evidence.
- Status: active, expiring_soon, redeem_only, invitation_only, unverified, closed, expired. Only use active when official evidence establishes current eligibility window; expiring_soon derived from a verified redemption deadline within seven days.
- Do not treat a terms URL as a redemption URL.
- Seed catalog is imported research awaiting fresh verification, including reported closed/redeem-only entries.

## Contributions and automation
- GitHub issue templates for new offers and corrections; require official URL and country.
- CI validates schema, unique IDs, URLs and dates; no secrets or private codes.
- Daily source checks and expiry review; propose changes through draft PRs.
- Hourly discovery is a proposed future workflow; use official public sources, deduplicate against existing campaigns, preserve unknowns. Network checks alone cannot establish eligibility or discover arbitrary new offers.
- No fabricated active statuses, automated redemption, or account testing.
