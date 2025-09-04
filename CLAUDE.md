# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is "prtrd-pipeline", an AI-powered content marketing platform for generating and distributing content across multiple social platforms (Twitter/X, Pinterest, Reddit) with comprehensive analytics tracking. The system uses a content pipeline architecture where ideas flow through bundles, assets, and packs for different platforms.

## Development Commands

```bash
# Development
npm run dev          # Start Next.js development server
npm run build        # Build for production  
npm start           # Start production server
npm run lint        # Run ESLint
npm run type-check  # Run TypeScript compiler checks
```

## Architecture Overview

### Database Schema
The application uses Supabase with PostgreSQL and has two main database schemas:
- `public` - Main application tables (organizations, projects, ideas, bundles, assets, packs, metrics_daily, etc.)
- `next_auth` - NextAuth.js authentication tables

### Core Data Flow
1. **Organizations** - Multi-tenant structure with org-level projects
2. **Projects** - Individual marketing projects with persona and analytics config
3. **Ideas** - Content ideas ingested from URLs or manual input
4. **Bundles** - Collections of generated content assets for an idea
5. **Assets** - Individual content pieces (posts, images, etc.) 
6. **Packs** - Platform-specific formatted content ready for publishing
7. **Metrics** - Daily aggregated analytics data from various sources

### Key Technical Components

**Authentication & Database:**
- NextAuth.js with Google OAuth
- Supabase for database and auth helpers
- TypeScript database types generated in `src/types/database.ts`

**UI Framework:**
- Next.js 14 with App Router
- Radix UI components for accessible primitives
- Tailwind CSS with custom styling
- Lucide React icons

**API Integration:**
- OpenAI for content generation
- Platform APIs for publishing (Twitter, Pinterest, Reddit)
- Bitly for URL shortening and click tracking
- Google Analytics 4 for web analytics

### Directory Structure

```
src/
├── app/                 # Next.js App Router pages and API routes
│   ├── api/            # API endpoints for all functionality
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Main dashboard interface
│   ├── projects/       # Project management pages  
│   ├── ideas/          # Ideas management
│   ├── bundles/        # Content bundles
│   ├── packs/          # Publishing packs
│   ├── analytics/      # Analytics dashboard
│   ├── hub/           # Public content hub
│   └── share/         # Shared content viewing
├── components/         # Reusable UI components
│   ├── ui/            # Base UI components (Radix + custom)
│   ├── navigation.tsx  # Main navigation
│   └── providers.tsx   # Context providers
├── lib/               # Utility functions and configurations
│   ├── supabase/      # Database client setup
│   ├── auth.ts        # NextAuth configuration  
│   └── utils.ts       # General utilities
└── types/             # TypeScript type definitions
```

### Environment Configuration

Required environment variables (see docs/LOCAL_TESTING_GUIDE.md for Google OAuth setup):
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` - Google OAuth
- `NEXTAUTH_SECRET` & `NEXTAUTH_URL` - NextAuth configuration
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase
- `OPENAI_API_KEY` - AI content generation
- Bitly and GA4 credentials for analytics

### Analytics & Metrics Architecture

The platform implements a two-layer metrics system:
1. **Inbound Traffic** - Bitly click tracking, GA4 session data, platform engagement metrics
2. **Site Behavior** - Landing page analytics, conversion tracking

### Key API Routes

- `/api/ideas/` - Content idea management and URL ingestion
- `/api/factory/generate/` - AI content generation 
- `/api/bundles/` - Content bundle operations
- `/api/packs/` - Platform-specific content packs
- `/api/metrics/` - Analytics data collection and sync
- `/api/dashboard/metrics/` - Dashboard analytics API

### Development Notes

- Uses TypeScript strict mode with comprehensive type safety
- All database interactions use typed Supabase clients
- React Hook Form with Zod validation for form handling  
- Responsive design with mobile-first approach
- Internationalization support with i18n utilities

### Testing & Deployment

- Development server runs on port 3000 (or 3002 per local config)
- Built for deployment on Vercel with appropriate configuration
- Supabase handles database migrations and schema updates
- Local testing guide available in `docs/LOCAL_TESTING_GUIDE.md`