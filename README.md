# PetDex

**Your Real Pet. Your Digital World.**

PetDex is a Next.js app for creating a digital companion from a pet profile, customizing its appearance, caring for it in a 3D world and sharing public pet profiles with a community.

## Stack

- Next.js 13 App Router + React 18 + TypeScript
- Tailwind CSS + shadcn/ui components
- Three.js + React Three Fiber + Drei for the 3D pet viewer and environments
- Supabase Auth, Postgres, Storage, Row Level Security and RPCs

## Run locally

1. Install Node.js 18.17+.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and anon key.
5. Apply the SQL migrations in `supabase/migrations` in timestamp order using the Supabase SQL editor (or Supabase CLI).
6. Start the app: `npm run dev`.
7. Verify with `npm run typecheck` and `npm run build`.

## Supabase setup still required

- Create a Supabase project and set the two public environment variables.
- Apply all three migrations in `supabase/migrations`. They create the database tables, RLS policies, pet-care RPC, achievement triggers and storage buckets.
- In Supabase Authentication, configure the allowed site URL and redirect URLs for local development and the deployed domain.
- The photo-to-AI character endpoint called by the creator is `generate-character`. It is intentionally not treated as live until an AI provider and its secret key are supplied and the Edge Function is deployed. Manual appearance design and the local 3D model do not require an AI key.

## Current product areas

- Landing page, login and signup
- Dashboard and My PetDex collection
- Pet creation wizard with photo upload, manual fallback and 3D preview
- Appearance customization studio with live 3D preview and saved presets
- 3D virtual world with care interactions and multiple environments
- Individual pet profiles, public discovery, likes and community posts
- Achievements, notifications and account privacy settings

## 3D rendering notes

The current pet model is a procedural Three.js character with species-specific features, coat colours, markings, accessories, lighting, shadows and animation. The realistic finish adds instanced coat fibres to the procedural model. This is a local, free rendering approach; it is not yet a photorealistic reconstruction of an uploaded photograph. Photo-faithful AI recreation needs a configured generation provider and deployed Edge Function.

## Security notes

- Never put a Supabase service-role key or AI provider secret in a `NEXT_PUBLIC_*` variable or browser code.
- Original pet photos are stored in the private `pet-photos` bucket.
- User-scoped tables use RLS. Pet stats are updated through the `pet_action` RPC rather than direct client updates.
