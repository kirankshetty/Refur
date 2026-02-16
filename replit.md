# Refur Frontend

## Overview
Refur is a referral marketplace frontend application ("India's #1 Referral Marketplace"). It's built with Next.js 14 and allows users to explore referral/sponsor opportunities and download the mobile app. The frontend is now integrated with a MongoDB dev database for data storage.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom CSS
- **Database**: MongoDB (connection via MONGODB_URI secret)
- **UI Libraries**: Framer Motion, React Icons, CoreUI Icons, React Accordion
- **Node.js**: v20

## Project Structure
- `app/` - Next.js App Router pages and components
  - `api/` - Next.js API routes (connected to MongoDB)
    - `product/link/` - GET product and user data by encoded link
    - `referral/link/create/` - POST create new referral (session-validated, derives userId from session)
    - `referral/link/verify/[id]/` - POST verify referral OTP
    - `referral/upload/resume/` - POST upload resume file
    - `dashboard/` - GET dashboard stats, leaderboard, trending referrals
    - `dashboard/referrals/` - GET user's referrals grouped by job with search
    - `dashboard/referrals/interested/` - POST self-referral (I'm Interested)
  - `components/` - Reusable UI components (Navbar, Button, Input, Product)
  - `sections/` - Page sections (Hero, FAQ, Footer, HowItWorks, etc.)
  - `hooks/` - Custom hooks (API requests, outside click)
  - `config/` - App configuration (API_BASE_URL points to /api)
  - `apply/` - Application pages with dynamic slug routing
  - `privacy-policy/` - Privacy policy page
  - `dashboard/` - Authenticated user dashboard
    - `layout.tsx` - Dashboard layout with sidebar nav, top navbar, profile dropdown
    - `page.tsx` - Dashboard home (welcome, stats)
    - `profile/page.tsx` - My Profile (name, LinkedIn, CV upload)
    - `referrals/page.tsx` - My Referrals (job cards, search, refer candidate modal, I'm Interested)
    - `explore/page.tsx` - Explore opportunities page
  - `admin/` - Administrator panel (dark theme, role-protected)
    - `layout.tsx` - Admin layout with dark sidebar, red accents, role guard
    - `page.tsx` - Admin Dashboard (platform stats, recent users/referrals)
    - `add-users/page.tsx` - Add/search users with form and paginated table
    - `add-jobs/page.tsx` - Add/search jobs with form and paginated table
    - `observability/page.tsx` - Platform health and activity monitoring
    - `notifications/page.tsx` - Send and manage platform notifications
    - `settings/page.tsx` - Admin account settings and platform config
- `lib/` - Shared utilities
  - `mongodb.ts` - MongoDB connection singleton
  - `session.ts` - Session creation/validation/deletion with SHA-256 hashed tokens
- `public/` - Static assets (images, data JSON files, uploaded resumes)
- `next.config.js` - Next.js configuration
- `tailwind.config.ts` - Tailwind CSS configuration

## MongoDB Collections
- `users` - User accounts with roles (referrer, sponsor, admin), OTP fields
- `sessions` - Hashed session tokens with expiry (7-day TTL)
- `products` - Job/referral listings
- `organizations` - Companies/organizations
- `referrals` - Referral applications
- `roles` - User roles (ADMIN, REFERRER, SPONSOR, etc.)
- `categories` - Product categories
- `wallets` - User wallet balances
- `transactions` - Payment transactions
- `notifications` - User notifications
- `bookmarks`, `banks`, `userbankdetails`, `reviews`, `banners`, `promotionrequests`

## Development
- **Dev server**: `npm run dev` (runs on port 5000, bound to 0.0.0.0)
- **Build**: `npm run build`
- **Start**: `npm start`

## Configuration
- `MONGODB_URI` secret required for database connection
- `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` secrets for LinkedIn OAuth
- Remote image patterns configured for AWS S3 bucket (refur-app.s3.ap-south-1.amazonaws.com)
- API calls use local `/api` routes instead of external `api.refur.app`

## Auth Architecture
- Session tokens are SHA-256 hashed before storage in MongoDB `sessions` collection
- `/api/auth/me` validates session token against DB (not just cookie existence)
- `/api/auth/update-roles` requires valid session matching the userId
- OTP verified with null checks on `otpSentAt` field
- Logout deletes session from DB via DELETE `/api/auth/me`

## LinkedIn OAuth Integration
- OAuth 2.0 Authorization Code Flow with CSRF protection (server-side state stored in `linkedin_oauth_states` collection with TTL)
- Per-user LinkedIn credentials: users enter their own Client ID and Client Secret in Settings
- Credentials stored per-user in MongoDB (client secret encrypted AES-256-CBC at rest)
- Callback validates session + state match before linking
- Access tokens encrypted (AES-256-CBC) before storage in MongoDB `users` collection
- API routes: `/api/auth/linkedin/authorize`, `/callback`, `/status`, `/disconnect`, `/credentials`
- Settings page has "Connect LinkedIn" section with credential inputs and connect/disconnect UI
- Scopes: openid, profile, email (open permissions, no partner approval needed)
- Falls back to server-level LINKEDIN_CLIENT_ID/LINKEDIN_CLIENT_SECRET env vars if no per-user credentials

## HappenStance Integration
- AI-powered professional network search using `happenstance-ai` npm package
- Per-user API key stored encrypted (AES-256-CBC) in MongoDB `users` collection (`happenstanceApiKeyEnc` field)
- API routes: `/api/happenstance/credentials` (POST save / DELETE remove), `/api/happenstance/status` (GET check), `/api/happenstance/search` (POST search)
- Settings page has "HappenStance" section with API key input, save/update/remove functionality
- Search builds natural language description from job details and queries HappenStance research API
- Results include candidate name, title, company, match score, connection path, profile URL
- HappenStance section added to Refer Candidate modals on both Explore and My Referrals pages
- Clicking a candidate auto-fills the referral form name field

## Refer a Friend
- Dedicated page at `/dashboard/refer-a-friend` for referring friends to the platform
- Users earn 10 coins per referral, credited immediately to their wallet
- API: `/api/refer-friend` (POST create referral + award coins, GET list referrals)
- Duplicate detection by email prevents re-referring same friend
- MongoDB collections: `friend_referrals` for referral records, `wallets` for coin balance, `transactions` for coin history
- Ribbon banner at top of dashboard ("Need more coins? Refer a friend") with dismiss option, similar to Replit
- Sidebar menu item "Refer a Friend" placed above Settings

## Administrator Panel
- Dark-themed admin layout (gray-900 navbar/sidebar, red accents) to differentiate from user dashboard
- Admin user: Admin@refur.app / 9840256845, seeded via POST `/api/admin/seed`
- Access control: Routes check `user.applicableRoles.includes("ADMIN")` or `user.role === "admin"`; non-admins redirected to `/dashboard`
- 6 menu sections:
  1. **Dashboard** - Platform overview with stat cards (users, jobs, referrals, organizations, active jobs), recent users, recent referrals
  2. **Add Users** - Create new users (name, email, phone, role), searchable paginated user table
  3. **Add Jobs** - Create job listings (title, description, skills, location, work type, experience, referral amount), searchable paginated job table
  4. **Observability** - Activity monitoring with registered users, active jobs, total referrals, activity log
  5. **Notifications** - Send announcements with category (General/Announcement/Update/Alert/Promotion), audience targeting (All Users/Referrers/Sponsors/Individual), user search, broadcast confirmation, paginated history with recipient details
  6. **Settings** - Admin account info, platform configuration display (OTP expiry, session duration, referral coins, max attempts), password management (set/change), SMTP email configuration display with test email functionality
- API routes: `/api/admin/seed` (POST), `/api/admin/stats` (GET), `/api/admin/users` (GET/POST), `/api/admin/jobs` (GET/POST), `/api/admin/notifications` (GET/POST)
- Admin Panel link visible in user dashboard sidebar only for admin users

## Recent Changes
- 2026-02-16: Enhanced Add Jobs with comprehensive form (20+ fields in 5 sections), bulk Excel upload (CIEL HR template), improved jobs table with location/workType/currency
- 2026-02-16: Created /api/admin/jobs/bulk-upload endpoint with intelligent column mapping, Excel/CSV parsing (xlsx library)
- 2026-02-16: Rebuilt Observability page with comprehensive monitoring: activity feeds (users/jobs/referrals/transactions), world heat map, uptime status with alerts, regional breakdown, sparkline growth charts, auto-refresh
- 2026-02-16: Created /api/admin/observability endpoint with aggregated stats, growth data, uptime health checks, regional distribution
- 2026-02-16: Built Administrator panel with dark-themed layout, 6 menu sections, role-based access control
- 2026-02-16: Created admin API endpoints for stats, user management, job management, notifications
- 2026-02-16: Seeded admin user (Admin@refur.app / 9840256845) with ADMIN role
- 2026-02-10: Added Refer a Friend feature with 10 coins per referral, dedicated page, sidebar menu, and ribbon banner
- 2026-02-10: Created /api/refer-friend endpoint with wallet coin awarding and duplicate detection
- 2026-02-10: Added HappenStance AI integration for network-based candidate search
- 2026-02-10: Created /api/happenstance/search, /credentials, /status endpoints with encrypted API key storage
- 2026-02-10: Added HappenStance configuration section in Settings page
- 2026-02-10: Added HappenStance search section to Refer Candidate modals on both Explore and My Referrals pages
- 2026-02-08: Added LinkedIn Network Candidate Search: uses LinkedIn Connections API (if partner access) or AI-generated 1st-degree network search strategies
- 2026-02-08: Created /api/linkedin/network-candidates endpoint with LinkedIn API integration and OpenAI fallback search strategies
- 2026-02-08: Added LinkedIn Network section to Refer Candidate modals on both Explore and My Referrals pages
- 2026-02-08: Added per-user LinkedIn Client ID and Client Secret input fields in Settings, stored encrypted in MongoDB
- 2026-02-08: Added LinkedIn OAuth 2.0 integration with CSRF-protected state, encrypted token storage, connect/disconnect UI in Settings
- 2026-02-08: Added AI Candidate Finder using OpenAI (gpt-4o-mini via Replit AI Integrations) to recommend matching users from platform + generate LinkedIn search URLs
- 2026-02-08: Created /api/recommend-candidates endpoint with PII masking (masked email/phone), ObjectId validation, session auth
- 2026-02-08: Added AI Candidate Finder UI section to Refer Candidate modals on both Explore and My Referrals pages
- 2026-02-08: Added CV parsing on upload (pdf-parse-new) to auto-populate candidate name, mobile, email, LinkedIn in Refer Candidate modal
- 2026-02-08: Created /api/referral/parse-cv endpoint for PDF text extraction and contact info parsing
- 2026-02-08: Built Explore page with job cards grid, prominent referral fees, DB-level search ($regex), job detail view, Refer Candidate modal, I'm Interested button
- 2026-02-08: Created /api/explore endpoint with MongoDB regex search, organization joins, individual job detail retrieval
- 2026-02-08: Built My Referrals page with job cards, search (min 3 chars), Refer Candidate modal (CV upload, candidate details), I'm Interested self-referral, status badges
- 2026-02-08: Added session validation to /api/referral/link/create (derives userId from session, persists email)
- 2026-02-08: Created /api/dashboard/referrals (grouped by job), /api/dashboard/referrals/interested (self-referral with duplicate check)
- 2026-02-08: Enhanced dashboard with Account Details, stat cards (Referrals Made, Referral Earned, Coins Earned, Coins Redeemed), LeaderBoard, My Referrals list, and Trending Referrals sections
- 2026-02-08: Created /api/dashboard endpoint with MongoDB aggregation for leaderboard and trending referrals
- 2026-02-08: Redesigned profile dropdown with editable header (name/email/phone), CV upload, role switch, and edit buttons
- 2026-02-08: Added /api/auth/profile (PUT) and /api/auth/upload-cv (POST) endpoints
- 2026-02-08: Added post-login dashboard with sidebar nav (Dashboard, My Referrals, Explore) and profile dropdown with 11 menu items
- 2026-02-08: Configured Gmail SMTP (admin@refur.app) for OTP emails
- 2026-02-08: Secured session management with DB-validated hashed tokens
- 2026-02-08: Added session validation to /me and /update-roles endpoints
- 2026-02-08: Integrated MongoDB dev database with Next.js API routes
- 2026-02-08: Updated company name to GreyOctopusLabs LLP
- 2026-02-08: Updated copyright year to 2026
