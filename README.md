# Carta QR

Carta QR is a Spanish-language digital menu and administration app for bars and restaurants. It uses Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth, PostgreSQL, RLS, and private Supabase Storage.

## Local setup

1. Install Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and use the project URL and publishable key from Supabase **Project Settings → API Keys**.
4. Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
5. In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to the redirect allow list. For a deployed app, add its HTTPS callback URL and change `NEXT_PUBLIC_SITE_URL` in Vercel.
6. Run `npm run dev` and open `http://localhost:3000`.

The `/preview` route is a design sample with clearly labelled demonstration content. Public establishment routes such as `/bar/my-restaurant` load only from Supabase.

## Supabase

The project currently uses Supabase project `qsiitjcqgqfvhobiopas` in `sa-east-1` (São Paulo). Its schema and RLS policies are kept in `supabase/migrations/`.

The migrations have been applied to the new development project. For a different project, apply the migrations in order with the Supabase CLI after linking it. Do not run schema migrations automatically in production.

The `bar-media` bucket is private. Product images live under `{bar-id}/products/`; logos and covers under `{bar-id}/brand/{logo|cover}/`. Browser uploads are converted to WebP and checked before upload. The public menu receives short-lived signed URLs only for active bars.

Only the Supabase URL and publishable key are required in the application. Never add a service role or secret key to the browser or repository.

## First use

1. Open `/admin/login` and create an account. Confirm the email if Supabase asks for it, then sign in.
2. Create the establishment name and slug in `/admin/setup`.
3. Add categories, products, photos, and public contact details from the panel.
4. Share `/bar/{slug}` with customers.
5. Owners can invite staff from `/admin/team`; the employee receives an email sign-in link and can then accept the invitation.

The team invitation flow uses Supabase Auth email delivery. Configure the Supabase Auth site URL and redirect allow list for each environment. The default Supabase mail sender has rate limits; production may need a custom SMTP provider.

## Commands

- `npm run dev` — local development
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript
- `npm run build` — production build

## Images and licensing

The demonstration menu uses Unsplash image URLs. Unsplash's license permits free commercial use without required attribution, while separate rights for any recognizable people, marks, or artwork shown in a photo can still apply. Establishments should upload their own product and brand photos for production. [Unsplash License](https://unsplash.com/license).

## Deployment

Import the GitHub repository in Vercel. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` for the deployment environment. Add `${NEXT_PUBLIC_SITE_URL}/auth/callback` to Supabase Auth's redirect allow list. Apply reviewed migrations separately before switching traffic.
