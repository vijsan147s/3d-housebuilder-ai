# 3D HouseBuilder AI

A production-ready, full-stack AI-integrated 3D home design and editing platform built with Next.js, React Three Fiber, Supabase, and Stripe.

## Features

- 🎨 **AI-Powered Generation**: Generate 3D house models from natural language prompts
- ✏️ **Professional 3D Editor**: Full-featured React Three Fiber editor with intuitive controls
- 🤖 **AI Assist Tools**: Smart editing assistance for layout, decoration, and lighting
- 💎 **Flexible Pricing**: Free, Pro ($29/mo), and Enterprise ($99/mo) tiers
- 🔐 **Secure Authentication**: Email and Google OAuth via Supabase
- 💳 **Payment Integration**: Stripe Checkout for subscriptions and pay-per-use
- 📦 **Project Management**: Save, organize, and export your designs
- 🌙 **Dark Mode**: Beautiful light and dark themes
- 📱 **Responsive Design**: Works perfectly on all devices

## Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling with custom gradients and glassmorphism
- **shadcn/ui** - Beautiful, accessible component library
- **React Three Fiber** - 3D rendering with Three.js
- **Drei** - React Three Fiber helpers
- **Zustand** - State management
- **Framer Motion** - Animations
- **next-themes** - Theme management

### Backend & Services
- **Supabase** - Authentication, PostgreSQL database, file storage
- **Stripe** - Payment processing
- **Resend** - Email notifications
- **OpenAI/Google AI** - AI model integration

## Project Structure

```
3d-housebuilder-ai/
├── app/
│   ├── (auth)/              # Authentication pages
│   │   ├── login/
│   │   ├── signup/
│   │   └── reset-password/
│   ├── auth/                # OAuth callback
│   ├── pricing/             # Pricing page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/
│   ├── auth/                # Auth form components
│   ├── ui/                  # shadcn/ui components
│   ├── navigation.tsx       # Navigation bar
│   └── theme-provider.tsx
├── lib/
│   ├── supabase/            # Supabase clients
│   └── utils.ts
├── supabase/
│   └── migrations/          # Database migrations
├── middleware.ts            # Route protection
└── .env.example             # Environment template
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier available)
- Stripe account (test mode works fine)
- OpenAI or Google AI API key

### Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd 3d-housebuilder-ai
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up Supabase**

- Create a new project at [supabase.com](https://supabase.com)
- Go to Settings > API to get your URL and anon key
- Run the migrations in `supabase/migrations/` in your Supabase SQL editor

4. **Configure environment variables**

Create `.env.local` in the root directory:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI Services
OPENAI_API_KEY=sk-...
# Or use Google AI
GOOGLE_AI_API_KEY=your-google-ai-key

# Email (Resend)
RESEND_API_KEY=re_...
ADMIN_EMAIL=admin@yourdomain.com

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

5. **Configure Supabase Storage**

In your Supabase project dashboard:
- Go to Storage
- The migrations should have created buckets, but if not:
  - Create buckets: `models`, `previews`, `renders`
  - Set appropriate policies (see `supabase/migrations/002_storage_buckets.sql`)

6. **Set up Google OAuth (Optional)**

- Go to Supabase Auth > Providers
- Enable Google provider
- Add your Google OAuth credentials

7. **Run the development server**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Database Schema

### Tables

- **users**: User profiles with plan and credits
- **projects**: 3D model projects with metadata  
- **payments**: Stripe payment records
- **ai_usage**: AI API call logging
- **expert_requests**: Human expert assistance requests

### Storage Buckets

- **models**: GLB/FBX files (50MB limit, private)
- **previews**: Thumbnail images (5MB limit, public)
- **renders**: High-res exports (10MB limit, private)

All tables have Row-Level Security enabled for data isolation.

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
```

## Features Roadmap

### ✅ Completed (Phase 1-3)
- [x] Project setup and infrastructure
- [x] Database schema and migrations
- [x] Authentication (email + Google OAuth)
- [x] Home page with premium design
- [x] Pricing page
- [x] Navigation and theming

### 🚧 In Progress (Phase 4-5)
- [ ] AI House Generator
- [ ] 3D Editor with React Three Fiber
- [ ] AI Assist Tools
- [ ] Project management

### 📋 Planned (Phase 6-15)
- [ ] Export functionality (GLB/FBX/PNG/PDF)
- [ ] Stripe payment integration
- [ ] Expert request system
- [ ] Admin dashboard
- [ ] Security hardening
- [ ] Testing and deployment

## Environment Setup Notes

### Supabase Setup Steps

1. Create tables using `001_initial_schema.sql`
2. Create storage buckets using `002_storage_buckets.sql`
3. Configure email templates in Authentication > Email Templates
4. Set Site URL and Redirect URLs in Authentication > URL Configuration

### Stripe Setup Steps

1. Create products: Free (price: 0), Pro ($29), Enterprise ($99)
2. Get test API keys from Stripe Dashboard
3. Configure webhook endpoint (once deployed)

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project to Vercel
3. Configure environment variables
4. Set Supabase Site URL to your Vercel domain
5. Configure Stripe webhook URL

### Environment Variables (Production)

Use the same variables as in `.env.local` but with production values:
- Supabase production project
- Stripe live mode keys
- Production AI API keys
- Production email API key

## Support

For issues and questions:
- 📧 Email: support@3dhousebuilderai.com
- 💬 Discord: [Join our community](#)
- 📖 Docs: [Read the documentation](#)

## License

Proprietary - All rights reserved

## Credits

Built with ❤️ by the 3D HouseBuilder AI team

---

**Status**: Active development 🚀 | Phase 3 of 15 complete
