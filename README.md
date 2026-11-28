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

## Supabase project

The live PetDex project is connected to this repository. Its core schema, social schema, compatibility migrations, private original-photo bucket, public character-image bucket, and `generate-character` Edge Function have been deployed.

The compatibility migrations in this repository were applied to the existing PetDex project after checking its actual schema. They are not a generic blank-project bootstrap; review the baseline schema before applying them to a different Supabase project.

One manual step remains for photo-faithful AI recreation: add a new provider key directly in Supabase **Project Settings → Edge Functions → Secrets** with the name `OPENAI_API_KEY`. Never place that secret in GitHub, source code, or a `NEXT_PUBLIC_*` variable. AI image generation can incur provider charges; manual 3D pet creation does not require this secret.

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


## Deploy to GitHub Pages

This repository is configured for a static GitHub Pages deployment at:

`https://pulkitmangla111-droid.github.io/virtualpetplay/`

The `.github/workflows/ci.yml` workflow builds the static export and deploys it automatically whenever changes are pushed to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source if it is not already selected.

### Supabase configuration for the deployed site

GitHub Pages cannot run Next.js server functions, API routes or middleware. PetDex therefore uses the browser-side Supabase client for hosted authentication and database access. To enable those features, add these repository Actions secrets under **Settings → Secrets and variables → Actions**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Then rerun the **PetDex GitHub Pages** workflow. These are the Supabase project URL and public anon/publishable key only. Never add a service-role key or AI provider secret to GitHub Pages or any `NEXT_PUBLIC_*` variable.

In Supabase Authentication, add the deployed URL to the allowed site URL / redirect URL list. Also apply the SQL migrations in `supabase/migrations` and verify the storage bucket policies and table RLS policies.

The public Supabase URL and publishable key are currently supplied to the Pages build workflow. The deployed site can therefore connect to the database and authentication. Photo-to-AI character generation additionally requires the server-side `OPENAI_API_KEY` secret in Supabase.

### Static hosting constraints

- Pet profile detail pages use `/pet?id=<pet-id>` because GitHub Pages cannot generate arbitrary server-side dynamic routes.
- The 3D viewer and local pet customization run in the browser and remain part of the static export.
- Any future server-only API route, middleware dependency or server action must be moved to an external backend (such as Supabase Edge Functions) before it can work on GitHub Pages.


### Enable AI pet recreation

After creating your Supabase project and applying the database migrations:

1. Install and sign in to the Supabase CLI, then link this repository to your project with `supabase link --project-ref YOUR_PROJECT_REF`.
2. Set the provider key as a server-side Edge Function secret: `supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY`.
3. Deploy the function: `supabase functions deploy generate-character`.
4. Keep JWT verification enabled for this function. The app sends the signed-in user's access token.
5. Test from **Create a Pet → Generate with AI**. If the provider rejects a request or has no available quota, the app offers its manual 3D customization path.

The provider key belongs only in Supabase Edge Function secrets. Never put it in GitHub Actions secrets with a `NEXT_PUBLIC_` name, browser code, or the repository.
