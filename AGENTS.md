<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Frontend only: no backend, database, Supabase/Firebase or secrets in this repo. Why: the backend (Next.js App Router, Prisma, Neon) is built separately.
- App code is JavaScript/JSX (`.js`/`.jsx`); only template files stay TypeScript. Why: the code is migrated into a JavaScript Next.js project.
- Routing uses TanStack Router file routes in `src/routes` (not React Router); route files stay thin so pages port to Next.js `app/` folders. Why: React Router is not supported on this stack.
- Components never import from `src/data` for live data or call `fetch`; they call `src/services/*`, which switch between mock data and `apiClient` via `VITE_API_BASE_URL`. Why: swapping in the real API must touch services only. (Static option lists and marketing copy may be imported from `src/data`.)
- Mock mutations go through `src/services/mockStore.js` (in-memory, resets on reload); never persist demo data to localStorage as if saved.
- Navigation and role access come from `src/config/navigation.js`; role gating in `DashboardLayout` is UI-only and must be re-checked by the backend.
- Colours come from the palette tokens in `src/styles.css` (forest, terracotta, peach, sage, deep-sage, coral, cream); no other hues or hard-coded hex in components.
- Illustrative numbers, testimonials and evaluations are labelled as demo/sample in the UI.
