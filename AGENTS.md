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

- **Database.** The independently managed Adventure'n'Sheet Supabase backend is excluded from Lovable schema management. See the project rules below.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Adventure'n'Sheet backend ownership

The owner has approved independent Supabase database management. Keep schema changes versioned in GitHub, reviewed and tested before production deployment. Do not let Lovable apply schema changes to this backend. Keep automatic production migrations disabled until a verified deployment workflow exists. Use separate development/test environments where possible. Enable RLS and deny access by default; never commit database passwords or privileged keys. Preserve existing frontend integration and local play.

## Valda rules source

Use the owner's **Valda's Class Update 1.3 [12-14-2026].pdf** (14 December 2026) for Valda classes, subclasses, companions, spells and appendices. It supersedes the January 2026 PDF. The existing "Valda 2024" content identifier refers to the rules family, not the revision. Verify legacy mechanics against 1.3 before extending them. Do not commit the source PDF.
