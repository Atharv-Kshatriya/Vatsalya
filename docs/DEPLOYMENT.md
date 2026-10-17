# VATSALYA Deployment Guide

## 1. Supabase Cloud Configuration
- **Region**: India region (e.g. `ap-south-1` Mumbai) for data localization under DPDP Act.
- Apply migrations:
  ```bash
  supabase db push
  ```
- Seed starter curriculum:
  ```bash
  pnpm seed:content
  ```
- Deploy Edge Functions:
  ```bash
  supabase functions deploy notify-urgent
  supabase functions deploy escalate-urgent
  ```
- Configure Webhook on `urgent_concerns` `INSERT` calling `notify-urgent` with `WEBHOOK_SECRET`.

## 2. Frontend Hosting (Cloudflare Pages / Vercel)
- **Framework Preset**: Vite
- **Build Command**: `pnpm --filter web build`
- **Output Directory**: `web/dist`
- **Environment Variables**:
  - `VITE_SUPABASE_URL`: Supabase project URL
  - `VITE_SUPABASE_ANON_KEY`: Supabase anon public key
  - `VITE_DEMO_MODE`: `true` for demo environment, `false` for live pilot.

## 3. Production Deployment Status
- **Primary Clean URL**: [https://vatsalya-lite.vercel.app](https://vatsalya-lite.vercel.app)
- **Alternate Clean URL**: [https://vatsalya2.vercel.app](https://vatsalya2.vercel.app)
- **Deployment Target**: Vercel (Production)
- **Headers & CSP**: Configured via `web/vercel.json` and `web/public/_headers`
- **PWA Service Worker**: Active and caching app shell offline.

## 4. Operational Extension Routes
- **Digital Migration Record Handoff**: `/app/transfer/receive`
- **District & Taluka Analytics Hub**: `/coord/analytics` & `/analytics`
- **Public Volunteer Credential Verification**: `/verify/cert/:certCode`
- **Partner & Community Referral Portal**: `/partners`
- **Trilingual Support**: English (`en`), Marathi (`mr`), Hindi (`hi`)

## 5. 1-Click Instant Demo Access
- **Volunteer**: `savitri.gaikwad@vatsalya.demo` (or 1-click button on login screen)
- **Coordinator**: `deepa.kulkarni@vatsalya.demo` (or 1-click button on login screen)
- **Direct App Link**: [https://vatsalya-lite.vercel.app/login](https://vatsalya-lite.vercel.app/login)

