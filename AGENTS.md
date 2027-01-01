<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
# Testimonial Wall
 
A small app for a freelancer. Clients leave a review through a form, the owner approves it, and approved reviews show on a public wall.
 
This is also a learning project. The owner knows MERN and is learning Next.js and TypeScript.
 
## Stack
 
- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4
- MongoDB Atlas with Mongoose
- Zod 4 for validation
- shadcn/ui, being added now, mainly for toasts
- npm, on Fedora Linux
 
Check `package.json` for exact versions before using a version-specific API.
 
## Commands
 
```bash
npm run dev      # start the dev server on http://localhost:3000
npm run build    # production build, also checks types
npm run lint     # ESLint
```
 
## Folder map
 
```text
src/
  app/
    layout.tsx                  root layout: html, body, metadata, globals.css
    page.tsx                    home page
    globals.css
    leave-a-review/             review form page
    wall/                       public wall page
    api/
      leave-a-review/route.ts   POST, creates a review
      wall/route.ts             API for the wall
  components/
    home/                       Navbar
    leave-a-review/             Form.tsx, Radio.tsx, Header.tsx, action.ts
    ui/                         shadcn components
  db/
    connection.ts               exports connectDB()
    models.ts                   default export: Review model
  lib/
    types.ts                    shared types
    utils.ts                    shadcn helper
  Fonts/                        next/font setup
```
 
`@/` points to `src/`. API routes must be inside `src/app/api`. Next.js ignores them anywhere else.
 
## Data
 
A review has `name`, `role`, `rating` and `review`. Rating is a whole number from 1 to 5.
 
The text field is called `review`, not `message`. Read `src/db/models.ts` before changing fields, because it is the source of truth.
 
## How a review is saved
 
1. `Form.tsx` sends the form through `useActionState`.
2. `submitForm` in `action.ts` checks the data with Zod `safeParse`.
3. If the data is bad, it returns `{ ok: false, message, fieldErrors }`.
4. If the data is good, it calls `connectDB()` and then `Review.create()`.
5. The form shows `fieldErrors` under each field and `message` in a toast.
 
## Rules
 
### Data and server code
 
- Use Server Actions for this app's own forms. Use API routes only for outside clients such as Postman.
- Do not call this app's own API from a Server Action or Server Component. Use Mongoose directly. No axios and no hardcoded `localhost` URLs.
- Call `await connectDB()` before every query. It must reuse one cached connection and must throw when it fails.
- Return errors the user can fix. Use `try/catch` for unexpected ones, log them with `console.error`, and send the user a general message.
- Pick the allowed fields by name. Never pass a raw request body to Mongoose.
- Use `.lean()` for read-only queries, and turn `_id` into a string before passing it to a Client Component.
- `params` and `searchParams` are Promises. Always `await` them.
- In a route handler, `return` the `Response`.
- On updates, pass `runValidators: true`, because Mongoose skips schema checks there by default.
 
### Components
 
- Use Server Components by default. Add `"use client"` only for state, effects, refs or event handlers.
- Only the root layout has `<html>` and `<body>`.
- Every form input needs a `name` that matches the Zod schema. An `id` alone is not sent.
- Rating radios share `name="rating"` and have values from 1 to 5.
- Style a selected radio with `has-checked:` or `peer-checked:`, not with a ref.
- `next/image` needs `width` and `height`, or `fill` inside a sized, positioned parent.
- Use `min-h-dvh`, not `min-h-screen`, for full-height pages.
 
### Toasts
 
- Use shadcn's `toast` from `@/components/ui/toast`, called with `toast.add({ title, description, type })`. Do not add `sonner`.
- Put `<Toaster />` once in the root layout.
- Show toasts from Client Components. A Server Action cannot show one.
 
### Design
 
- Light theme: background near `#f8f9fb`, with soft violet and yellow glows.
- White rounded cards, near-black buttons, violet accents.
- Bitcount Grid Double is for large headings only.
- Keep this look when adding shadcn components. Check `git diff` after running its CLI, because it can change `globals.css` and fonts.
 
### Secrets
 
- Never commit, print or ask for the contents of `.env`.
- The code needs `MONGODB_URI`. If the connection URL is `undefined`, compare the name in `.env` with the one in `connection.ts`.
 
## Git
 
- `main`: stable code
- `db-implementation`: database, API and form work
- `shadcn-toast`: planned branch for shadcn work
 
Commit before running a tool that edits many files. Do not commit, push, or delete anything unless asked.
 
## Still to do
 
Check the code first, because some of these may already be done.
 
- [ ] Move `submitForm` from axios to a direct `Review.create()`
- [ ] Return Zod errors from the action instead of throwing
- [ ] Show field errors and a toast in `Form.tsx`
- [ ] Fix the type errors in `components/ui/toast.tsx`
- [ ] Add Zod checks to the POST route, or delete the route if nothing uses it
- [ ] Build the wall page
- [ ] Add an `approved` field that is `false` by default, and show only approved reviews
- [ ] Add an admin page with login, and check for admin inside every approve and delete action
- [ ] Cache the wall with `"use cache"` and `cacheTag("reviews")`, then call `updateTag("reviews")` when a review is approved
- [ ] Limit spam on the public form
- [ ] Deploy to Vercel with the environment variables set there
 
## Working with the owner
 
- Use simple, everyday words. Explain a technical term the first time.
- Start with the answer. Say plainly when something is wrong or there is a better way.
- To explain code, show the whole block first, then go through it one line at a time.
- After explaining a concept, end with a small text flowchart and a short summary.
- For a bug, give the cause, then the fix, then why it works.
- Change only what the task needs, and do not redesign working UI.
- Give Linux commands.
 