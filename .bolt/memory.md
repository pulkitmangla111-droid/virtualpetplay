# Project memory

## Product intent & audience

- **PetDex**: A platform where users create digital representations of their real pets and interact in a digital world.
- Target audience: Pet owners who want a digital companion, social pet community, and gamified achievements.
- Core value prop: "Your Real Pet. Your Digital World." — bridge physical pets into a digital/virtual experience.

## Brand personality & voice

- Playful, warm, and imaginative — pets are characters with personality.
- Production-quality presentation; not generic or cookie-cutter.
- User-facing copy is inviting and accessible (e.g., "Create Your Pet" wizard language).

## Visual design & UX direction

- Landing page features animated live pet characters across multiple species and art styles.
- Multi-step wizard pattern (4 steps) for pet creation — structured, guided UX.
- Manual character designer as primary pet-creation flow (until AI key is configured).
- Tech stack: Next.js (App Router), Tailwind CSS, shadcn/ui, Lucide React icons.
- Supabase database with row-level security on all user-scoped tables.
- Server/Client Component boundaries handled per Next.js conventions (`"use client"` where hooks are used).

## Decisions, constraints & rationale

- First registered account automatically receives admin access — simple bootstrap for admin dashboard.
- AI generation is planned but not yet wired; manual character designer is the working fallback.
- Database schema is fully built and live: profiles, pets, likes, comments, follows, posts, achievements, notifications, reports, private photo storage — all RLS-protected so users can only modify their own data.
- No extra UI/icon packages beyond shadcn/ui and lucide-react unless explicitly requested.
- Build verified clean before preview.

## Open questions & assumptions

- AI generation provider/key not yet configured — which service will be used for pet character generation?
- Remaining pages unbuilt: dashboard, My Pets gallery, customization studio, virtual world, community feed, achievements page, notifications, settings, admin dashboard.
- Virtual world scope and interaction model not yet defined.
- Admin dashboard feature set not yet specified beyond first-account bootstrap.
- Monetization or premium features not yet discussed.