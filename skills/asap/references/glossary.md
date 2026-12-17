# ASAP glossary

## Workspace and access

**ASAP / osionos** — ASAP is the product name. Its code base and API tools still use osionos.

**Workspace** — The container for pages. Hosted workspaces have members. In ASAP Local
the workspace is a folder of `.omd` files for one owner.

**Teamspace** — A group of pages within a workspace, with owners and open, closed or
private access. Manage it in Settings > Teamspaces.

**Member / collaborator** — Settings lists workspace roles of owner, admin, member and guest.
A page collaborator can be a viewer, editor or owner on that page.

**Visibility** — The page's `private`, `shared` or `public` read setting. Also check grants
and inherited rules. Publishing to the web has its own controls and link.

**Archive** — A timestamp marks a page as archived. Archived files offers Restore and a
separate permanent delete action.

## Pages and data

**Page** — An item with an ID, title, optional icon and cover, and a place in the tree.
`parentPageId` points to its parent. The title appears above the body.

**Surface** — How ASAP presents a page. Examples include an ordinary block page, agent
conversation, Home, folder, wiki, app and code editor.

**Folder / wiki** — Both group children. A folder only groups them. A wiki opens its own
index and can track article owners, status and verification.

**Block** — A unit of page content with an ID, type, content and optional children.
A toggle can contain other blocks. A database block can reference a database and view.

**`.omd`** — A page file with a Markdown body. Front matter between `---` lines holds
metadata as one `key: JSON` pair per line. A block overlay preserves extra fields.

**Template / section / shell** — A template supplies reusable page content. A section
inserts a smaller layout. A page shell supplies a whole layout such as a dashboard.

**Database / record** — A database holds records with a common set of typed fields.
A record is one item, such as a task. A plain table block is a different block type.

**Property** — A typed field such as status, number or date. Page properties appear below
the title. Database properties also support calculations such as formulas and rollups.

**View** — One presentation of a database, such as a table, board, timeline or chart.
A dashboard view can combine statistics and other views.

**My data** — Built-in sources with `sys:` IDs, such as My pages and My tasks.
The slash menu inserts views over these sources.

**Page link / backlink** — A link names a destination page. **Linked from** on the
destination can show pages that refer to it. **Unlinked mentions** are separate.

## Navigation and tools

**Rail / Explorer** — The left strip opens panels and tabs. Look under More for secondary
entries. Explorer is the panel for navigating the page tree.

**Home / profession** — Home offers Dashboard, Second Brain, Database, Gallery and (ASAP Local
0.6.105 and later) Apps. The profession selected at setup shapes the initial Home and profile.

**Second Brain** — A graph of pages and their links. Opening it in Local reads the
workspace's pages and links again as they change.

**Launcher** — The top search field for finding pages, running commands and changing
settings. Its `/` hands a draft to the assistant. The page editor's `/` inserts blocks.

**Automation / workflow** — A keyboard binding can run a command. An enabled custom
automation can also appear in the launcher and run a sequence of steps.

**Whiteboard / diagram / layout** — Draw on a board, render a diagram from a stored
specification, or arrange blocks in a layout grid with movable, resizable cells.

**Workbench** — The editing area with tabs, panes and a bottom dock. A code page opens
in the code editor. Its content is stored as a code block.

**Machine / terminal** — A paired computer can supply a terminal. The Local terminal
runs the owner's own shell. A shell command can change real files.

**App / widget / integration** — An app opens in a tab. A widget shows a small view
of an app. A Local connection lets ASAP run actions through a connected app.

**Binocle / agents** — Binocle is the in-app assistant. Specialist agents include
Architect for databases, Writer for documents, Analyst for analysis and Guide for help.

**In-app skill** — Workspace instructions for the assistant. Its editor limits IDs to
2–32 characters, descriptions to one line of 160 characters and bodies to 6,000 characters.

**MCP / PAT** — Model Context Protocol exposes page tools to outside agents. A personal
access token grants scopes. The stdio and remote servers expose different tools.

## Sources

- `src/shared/config/brand.ts:9-15`, `src/shared/config/bots.ts:16-22`
- `Univers42/asap:apps/osionos-electron/RELEASE-NOTES.md:1-6,27-33,53-59`
- `src/store/settings/types.ts:103,125`
- `src/features/settings/teamspaces/TeamspacesPanel.tsx:44-57`
- `src/entities/page/model/types.ts:15-27,53-106,180-190`
- `src/features/share/SharePopover.tsx:41-42,182-188,273-276`
- `src/store/pageStore.actions.ts:443-459`, `src/pages/trash-view/ui/TrashView.tsx:132-133`
- `src/entities/block/model/types.ts:24-59,153-156,185-198`
- `src/features/page-file/model/frontMatter.ts:54-59,73-85`
- `src/features/page-file/model/pageFileCodec.ts:102-113,136-142`
- `src/features/slash-commands/model/sectionSlashCommands.ts:12-56`
- `src/data/templates/catalogue/shells/workspaceShells.ts:31-40`
- `src/data/templates/catalogue/project-tracker.ts:24-44,85`
- `src/shared/notion-database-sys/packages/contract-types/src/index.ts:14-42,85-96`
- `src/widgets/database-view/model/sysDataSources.ts:74-97`
- `src/features/slash-commands/model/sysSlashCommands.ts:23-32`
- `src/entities/page/ui/PageConnections.tsx:49-52,86-90`
- `src/widgets/activity-rail/model/railItems.ts:50-52,80-81,101-145`
- `src/widgets/activity-rail/ui/RailHomeButton.tsx:30-35`
- `tests/e2e/functional/professionTemplates.spec.mjs:40`
- `src/widgets/top-bar/model/paletteModes.ts:36-43`
- `src/widgets/top-bar/model/launcher/automationRows.ts:29-36,64-67`
- `tests/browser/specs/blockCreation.mjs:38-62`, `tests/e2e/functional/paletteModes.spec.mjs:106`
- `tests/e2e/functional/layoutEditor.spec.mjs:145-219`
- `tests/e2e/functional/workbench.spec.mjs:31-45`
- `src/features/machines/ui/MachinesPanel.tsx:13,108`
- `src/features/integrations/api/localIntegrations.ts:1-5,75-82`
- `src/features/ai/model/workspaceSkills.ts:23-45`
- `scripts/osionos-mcp-server.mjs:530-574,653-757`, `docs/ai/mcp.md:3-19`
