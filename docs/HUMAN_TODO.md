# VATSALYA Human TODO List

This document lists all tasks that require human decision, legal review, translations, external provider setup, or physical vetting before pilot/production launch.

- [ ] Native Marathi review of all consent, safeguarding and lesson text; Hindi translations.
- [ ] A teacher or NGO educator reviews and approves each lesson before real use.
- [ ] Name the safeguarding lead and backup for each village; add their phone numbers.
- [ ] Choose and configure the SMS or WhatsApp provider; set `SMS_PROVIDER_API_KEY`.
- [ ] Legal review: consent design, children's-data obligations under the DPDP Act, POCSO reporting duties, and the privacy page.
- [ ] Decide the data fiduciary, retention periods and deletion rules; write `docs/SECURITY.md` retention section.
- [ ] Choose the pilot village, partner NGO and session schedule.
- [x] Provision the VATSALYA demo Supabase project in Mumbai (`ap-south-1`); production demo frontend and schema are connected there.
- [ ] After human review gates are complete, provision a separate Supabase project for the pilot; keep `VITE_DEMO_MODE=false` there and seed only approved lessons.
- [ ] Run one backup restore drill into a scratch project before real use.
- [ ] Redraw the logo as SVG with text outlined; produce logo-mark-onecolor-teal.svg and logo-mark-onecolor-white.svg; replace logo-lockup PNG with a hand-redrawn SVG with outlined text.
- [ ] Replace the AI-generated hero and footer art with illustration or consented photography before any real pilot or press use.
- [ ] Native Marathi and Hindi review of handwritten note ("Safe, Supported, Seen" / "सुरक्षित • समर्थित • सक्षम").
