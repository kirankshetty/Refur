# Refur Frontend

## Overview
Refur is a referral marketplace frontend application ("India's #1 Referral Marketplace"). It's built with Next.js 14 and allows users to explore referral/sponsor opportunities and download the mobile app.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom CSS
- **UI Libraries**: Framer Motion, React Icons, CoreUI Icons, React Accordion
- **Node.js**: v20

## Project Structure
- `app/` - Next.js App Router pages and components
  - `components/` - Reusable UI components (Navbar, Button, Input, Product)
  - `sections/` - Page sections (Hero, FAQ, Footer, HowItWorks, etc.)
  - `hooks/` - Custom hooks (API requests, outside click)
  - `config/` - App configuration
  - `apply/` - Application pages with dynamic slug routing
  - `privacy-policy/` - Privacy policy page
- `public/` - Static assets (images, data JSON files)
- `next.config.js` - Next.js configuration
- `tailwind.config.ts` - Tailwind CSS configuration

## Development
- **Dev server**: `npm run dev` (runs on port 5000, bound to 0.0.0.0)
- **Build**: `npm run build`
- **Start**: `npm start`

## Configuration
- Remote image patterns configured for AWS S3 bucket (refur-app.s3.ap-south-1.amazonaws.com)
