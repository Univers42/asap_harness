# Organise a workspace

## Give each page a place and a useful name

1. Confirm the active workspace. The launcher builds its page index for one workspace at
   a time and skips archived pages. Check **Archived files** before recreating a missing page.
2. Open **Explorer**. Use **File > New folder** for a group that needs no introduction.
   A folder groups children and does not open as an article. Use a page for an introduction
   or turn it into a wiki via **… > More** for an editable index that lists its articles.
3. Pick **Add child page** on the parent's Explorer row to keep related work together.
   Avoid `/page` for this job. It links a new page in the first private workspace instead.
   Put the distinguishing words in the title, since the launcher indexes the title and
   the connection list shows titles. Use `Atlas launch review` instead of `Notes`.
4. In Local, keep a page's existing ID. Use the app to move an attached folder's pages.
   Without a stored ID, the app derives one from the workspace and relative path. The app
   stamps it before a move, so an external rename risks changing the link target.

## Make a useful starting page

Open **Home > Dashboard** for the built-in view. For a project, create a page such as
**Project Atlas** and use the dashboard shell's structure. Give readers one place to
see what changed and where to act.

| Put on the page | Why |
| --- | --- |
| Scope and last review date | The dashboard shell gives its figures an update cadence. |
| Current status, owner and next milestone | The project cards show who acts next and when. |
| This week's decisions and risks | The shell separates open questions from highlights. |
| Quick links to the brief, tasks and reviews | The home shell groups common destinations. |

Keep each article about one task so it can be linked by title, as in the docs home shell.
Replace sample link targets by selecting text and choosing **Page link** in the link picker.
Open the destination to verify it. The **Linked from** row can show the connection, and
**Home > Second Brain** shows how pages connect.

Skip a repeated title even if a shell includes one. The editor supplies an h1.
Use h2 and h3 for sections since the outline includes only levels 1–3 and needs at least
two qualifying headings. Split a long procedure into linked pages when its steps need
independent destinations. The knowledge base shell uses short lists of article links.

## Choose a page, a template or a database

| Need | Use | Reason |
| --- | --- | --- |
| One decision | Page | Keep the decision beside its reasoning, as in Meeting notes. |
| Repeated reviews | Template | Reuse the agenda, decisions, owners and due dates. |
| Tasks by status and due date | Database | Project tracker groups and dates the same rows. |

For a task list, keep one table of records. Show its status board on the project page and
use a timeline for due dates. Project tracker builds both views over one database, so a
status edit needs one source. Use `asap-databases` for setup.

When the catalogue is enabled, preview a template under **More > Templates** and use
**New page** for a fresh copy. To apply to the active page, check the page first.
An empty page takes the template without a dialog. For existing work press `Shift+A`
from the panel and choose **Keep a copy and apply** to preserve the original.
Escape cancels while the dialog is open. **Library > Templates** lists template pages.

## Choose the audience on the hosted app

Start drafts as private because workspace sharing expands the set of readers.
Check **Share** for people, teams, general access and inherited rules. Read access alone
does not grant edit rights. The server decides whether to accept a change.

| Visibility | Who can read under the page rules | What to check |
| --- | --- | --- |
| `private` | Owner and collaborators | Check existing grants before adding anyone. |
| `shared` | Workspace members | Use **Share with workspace** only for that audience. |
| `public` | Can include nonmembers | Check the surface and any published link separately. |

As the owner, use **Make private** or **Share with workspace** in the page context menu
for nonpublic pages. Check each child separately because these actions leave child
visibility unchanged. Review inherited rules at the parent that supplies them.
Copying a link does not publish a page. For an authorised web release, use **Share >
Publish to web** when available. Use **Unpublish** to withdraw the published link.
The visibility shortcuts are disabled on public pages. Local has no hosted sharing.

## Retire a branch safely

Inspect the children before choosing **Archive** on a page. Archiving can cascade through
a branch. In the page **…** menu the same action is labelled **Move to Trash**: it archives
the page, and Restore brings it back. Only **Delete** in Archived files removes it. Use
**More > Archived files > Restore** to recover a page. Permanent deletion cannot be undone. In Local, keep the page file in place because archiving records a
timestamp and deleting a file removes the page data.

## Sources

- `src/widgets/top-bar/model/launcher/pageRankIndex.ts:25-30`
- `src/features/block-editor/model/usePlaygroundBlockEditor.ts:2037-2053`
- `src/features/slash-commands/model/useSlashSelect.ts:412-433`
- `src/widgets/top-bar/model/menus/fileMenu.ts:52-53`
- `src/entities/page/model/types.ts:69-91`, `tests/e2e/functional/workbenchExplorer.spec.mjs:187`
- `tests/e2e/functional/wikiPage.spec.mjs:69-111`
- `Univers42/asap:apps/osionos-electron/native/externalPages.mjs:17-22,58-72`
- `Univers42/asap:apps/osionos-electron/native/pageFiles.mjs:144,176-189`
- `Univers42/asap:apps/osionos-electron/RELEASE-NOTES.md:1-5,27-33,194`
- `src/widgets/activity-rail/ui/RailHomeButton.tsx:30-35`
- `src/data/templates/catalogue/shells/workspaceShells.ts:11-40,57-66`
- `src/data/templates/catalogue/shells/knowledgeShells.ts:29-49`
- `src/data/templates/catalogue/project-tracker.ts:24-44,71-85`
- `tests/browser/specs/inlineToolbar.mjs:424-470`, `src/entities/page/ui/PageConnections.tsx:86-90`
- `src/entities/page/ui/PageTitle.tsx:138-155`, `src/widgets/page-toc/outline.ts:30-50`
- `src/widgets/page-toc/PageOutlineRail.tsx:190`
- `src/widgets/activity-rail/model/railItems.ts:80-81,101-113`
- `tests/e2e/functional/templatesPanel.spec.mjs:72`
- `tests/e2e/functional/templateApply.spec.mjs:89-126`
- `tests/e2e/functional/pageLibrary.spec.mjs:57`
- `scripts/bridge-page-read.mjs:71-100`, `src/shared/lib/auth/pageAccess.ts:310-357`
- `src/features/page-management/context-menu/actions/visibilityActions.ts:26-69`
- `src/features/share/SharePopover.tsx:41-42,182,239,273-276`
- `src/features/share/PublishSection.tsx:47-62`, `tests/e2e/functional/shareTeams.spec.mjs:67`
- `src/features/page-management/ui/PageOptionsPanel.tsx:125-129,364-368,430-443`
- `src/store/pageStore.actions.ts:438-472,990-1009`
- `src/pages/trash-view/ui/TrashView.tsx:194-212,239`
