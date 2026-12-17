# Keyboard and launcher

Use Ctrl on Windows and Linux or Cmd on macOS wherever a table says `Mod`.
A literal `Ctrl` means Control even on a Mac. Check **Settings > Keyboard shortcuts** for
changed bindings. The app seeds shortcuts as automations, but the editor, desktop and
individual controls also handle keys directly.

## Launcher

Press `Ctrl/Cmd+K`. Type a title or put a prefix in the **first character**.
Start with a space to search literally for a title such as `#1 roadmap`.

| Input | Result |
| --- | --- |
| No prefix | Ranked pages, commands, settings and people, plus available server hits |
| `>` | Commands and enabled workflows. Try `>Create page` or `>ask` for agents. |
| `:` | Settings. Type `:theme dark` and choose the matching value to apply it. |
| `/` | Ask Binocle. Enter fills an unsent draft without attaching a page. |
| `@` | People |
| `#` | Messages. With `osio.search.unified` off, `#` is ordinary text. |
| `?` | Available modes and help commands. Pick a mode to narrow the search. |

- Use Up and Down to move between rows, Home and End for the first and last. Enter
  runs the selected row. A matching page can outrank the calculator.
  Try `12 * 4` and press Enter on the answer to copy it.
- Press `Mod+K` again on a loaded page result to toggle its action panel. Enter defaults
  to Open. Other actions include Open in split, Copy link, Rename, Preview and, when
  enabled, Add to favourites or Remove from favourites.
- Rename, Create page and Quick capture open forms inside the launcher. Choose a location
  in Create page. Preview shows the first blocks read-only. Each pushed view retains its
  query. Backspace in an empty input at position zero returns to the previous view.
- Escape closes the action panel first, then backs out one view, then closes the launcher.
  If gray completion text appears, Escape can clear it first. Tab accepts it without sending.
  Without a completion, Tab can start Quick AI. Use arrows to navigate results.
- For free text, choose the **Create page** fallback explicitly to create anything.
  **Ask Binocle** prepares a draft. **Search messages** switches to `#` when available.
  Find destructive workflows under `>` and review the confirmation before proceeding.
- On develop, an address can open a sandboxed web tab. Words can offer **Search the web**
  after a matching page. Desktop web suggestions can send words as you type. They default
  on where supported. Use **Turn off** on the notice before typing sensitive queries.

## Default shortcuts

| Keys | Action and context |
| --- | --- |
| `Mod+K` or `Mod+P` | Search or Quick Open |
| `Mod+Shift+P` | Command mode |
| `Mod+,` | Settings |
| `Mod+Alt+N` | New page |
| `Mod+Alt+B` | Toggle sidebar. `Mod+B` also works outside text. |
| `Mod+Shift+E` / `Mod+Shift+G` / `Mod+Shift+F` | Explorer / Source Control / Search |
| `Mod+Alt+E` / `Mod+Alt+M` | Focus Explorer / Conversations |
| `Alt+Left` / `Alt+Right` | Back / forward outside text. `Mod+Alt+-` also goes back. |
| `Mod+1` / `Mod+2` / `Mod+3` | Focus an existing editor group |
| `Mod+\` | Split to the right |
| `Mod+K` then `Mod+O` | Open folder |
| `Mod+K` then `Mod+Z` | Toggle Zen mode |
| `Mod+=` / `Mod+-` / `Mod+0` | Zoom selected pane in / out / reset |
| `Ctrl+backtick` | Toggle bottom dock. Choose Terminal there for the shell. |
| `Ctrl+J` | Ask AI on the focused or selected block. Else toggle the dock. |
| `Alt` or `F10` | Focus the menubar |
| `Shift+F10` | Open a focused Explorer row's menu |
| `Mod+Shift+V` | Toggle preview on a Markdown code page |
| `Mod+Shift+D` | Dictate in a focused web composer. Local binds this to attach databases. |
| `Mod+Shift+S` / `Mod+Shift+R` | Desktop server chooser / reload app home |
| `Shift+A` | Apply from Templates. On a populated page, choose whether to keep a copy. |
| Arrow keys | Change selection in the theme gallery or a tab list |

For pane zoom, plus and numpad plus also work with `Mod`. Reset also accepts `Mod+Shift+0`
or `Mod+à` on AZERTY. For chords, press both combinations in sequence even if the first
opens Search.

## Editing

| Keys | Action and context |
| --- | --- |
| `Mod+Z` / `Mod+Shift+Z` or `Mod+Y` | Undo / redo with editor focus |
| `Mod+A` | Select all blocks once text is fully selected or blocks are selected |
| Escape | Clear block selection |
| `Mod+C` / `Mod+X` / `Mod+D` | Copy / cut / duplicate selected blocks |
| Delete or Backspace | Delete selected blocks |
| `Mod+V` / `Mod+Shift+V` | Paste / paste plain outside a text field |
| `Mod+Shift+Up` / `Mod+Shift+Down` | Move block up / down |
| `Mod+Alt+1` / `Mod+Alt+2` / `Mod+Alt+3` | Heading level 1 / 2 / 3 |
| `Mod+B` / `Mod+I` / `Mod+U` | Bold / italic / underline in editable text |
| `Mod+E` / `Mod+Shift+X` | Inline code / strikethrough |
| `Mod+Shift+L` | Add link. The seeded `Mod+Shift+K` automation is disabled. |
| Tab / Shift+Tab | Indent under previous sibling / outdent one level |
| Enter | Continue a list, leave an empty list item or start a paragraph after a heading |
| Shift+Enter | New line in title or assistant draft. Enter moves to body or sends a draft. |
| Space on an empty paragraph | Edit with AI when configured, otherwise type a space |
| `:` | Open emoji picker at the start of text or after a space, including in the title |

Use `Mod+E` for code because the dock also listens for Ctrl+backtick. Tab inserts spaces
inside code. A heading, divider or code block cannot take an indented paragraph.

In a new paragraph, type one to six `#` characters then Space for a heading.
Use `-` for bullets, `1.` for numbers, `[]` or `[ ]` for to-dos, `>` for toggles and `"`
for quotes. Follow the prefix with Space. Type `---` for a divider. For code, type three
backticks, an optional language and then Space or Enter.
These are editor triggers. Use `asap-omd-authoring` for file syntax.

## Slash menu groups

Type `/` in an empty paragraph or at the end of text, outside code. Filter by label or
alias, for example `/hea`. Press Enter on the intended result. Escape leaves the typed
query in place. Backspace past `/` to remove it.

| Group | What to look for |
| --- | --- |
| Basic blocks | Text, headings 1–6, lists, to-do, toggle, callout, quote, table, divider |
| Basic blocks | Page creates and links a page. Also Button, Emoji, Text color and Background. |
| Media | Image, video, audio, file, code and Link / URL |
| Layout | 2 columns, Layout inline, Layout full page and Profile header |
| Advanced | Inline and block equations, Diagram and Whiteboard when ready |
| Advanced | Placeholder on template pages and Profile field on the profile README |
| Database | Inline or full page. Full page starts as Table, or pick Board, Calendar or Gallery. |
| Embeds | Embed, Web bookmark, provider entries and App widget on develop |
| My data | Built-in `sys:` sources, Recently visited and Templates galleries |
| Sections / Page shells | Catalogue layouts when `osio.layout.modes` is on |
| My sections | Saved section templates in the same mode |
| Turn into | Convert the current block, including to Block equation or 2 columns |
| AI | Ask AI, Summarize, Continue writing, Improve writing, Fix spelling & grammar |
| AI | Make shorter or longer, Translate, Action items, Dictate, Explain, Draw a diagram |

Use **Explorer > row menu > Add child page** for a specific parent. `/page` creates in
the first private workspace and links the new page from the current block.

Use `/color red` or `/background red` for the whole block. Use `/whiteboard Project Atlas`
to create a named board. Provider entries include YouTube, Vimeo, TikTok, Twitch, Spotify,
SoundCloud, Loom, Figma, Google Maps, Google Drive, Tweet, Instagram, CodePen, GitHub Gist,
Miro, Excalidraw and PDF. For insertion details, use `asap-components`.

The AI group requires a configured service. Generate image also needs `osio.ai.images`.
**Ask AI** opens a prompt. Choosing **Summarize** runs the command immediately.
Inside the **assistant composer**, `/` opens conversation commands such as `/new`,
`/model`, `/agent`, `/context`, `/effort`, `/attach`, `/skills`, `/memory`, `/mcp`,
`/hub`, `/routing` and `/help`. Return to a page paragraph to insert blocks.

## Sources

- `src/widgets/top-bar/model/launcherNav.ts:45-56`
- `src/widgets/top-bar/ui/LauncherResults.tsx:194-214`
- `src/widgets/top-bar/model/launcher/completionKeys.ts:14-24`
- `src/features/ide/model/previewKeys.ts:37`
- `src/widgets/top-bar/model/paletteModes.ts:36-54`, `src/widgets/top-bar/model/settingRows.ts:43`
- `src/widgets/top-bar/model/launcher/rootRows.ts:14-16`
- `src/widgets/top-bar/model/launcher/calc.ts:18-26`
- `src/widgets/top-bar/model/launcher/webSuggestPrefs.ts:14-21`
- `src/widgets/top-bar/model/launcher/webSuggestRows.ts:30,50`
- `tests/e2e/functional/launcherWebSuggest.spec.mjs:14-16,49`
- `src/widgets/top-bar/model/usePaletteResults.ts:107,177`
- `src/widgets/top-bar/model/launcher/actions.ts:62-81`
- `tests/e2e/functional/paletteModes.spec.mjs:30-161`
- `tests/e2e/functional/launcherActions.spec.mjs:42-107`
- `tests/e2e/functional/launcherViews.spec.mjs:42-153`
- `tests/e2e/functional/launcherFallbacks.spec.mjs:27-88`
- `tests/e2e/functional/launcherAskBots.spec.mjs:23-41`
- `tests/e2e/functional/workflows.spec.mjs:55`
- `tests/e2e/functional/launcherCompletion.spec.mjs:56-67`
- `tests/e2e/functional/launcherWeb.spec.mjs:28-61`
- `src/features/automations/model/defaultAutomations.ts:13-75`
- `src/widgets/workbench/model/dockHotkeyDecision.ts:55-73`
- `src/components/blocks/EditableContent.tsx:1084-1120`
- `src/features/voice/model/shortcut.ts:16-27`, `apps/osionos-electron/main.js:213,232,256`
- `tests/e2e/functional/appMenubar.spec.mjs:441`
- `tests/e2e/functional/workbenchExplorer.spec.mjs:137`
- `tests/e2e/functional/markdownPreviewShortcut.spec.mjs:7`
- `tests/e2e/functional/themeGallery.spec.mjs:43`
- `tests/e2e/functional/appTabsInteract.spec.mjs:124`
- `tests/e2e/functional/templateApply.spec.mjs:89-126`
- `tests/e2e/functional/pageTitle.spec.mjs:90`, `src/entities/page/ui/PageTitle.tsx:42`
- `tests/e2e/functional/agentConversation.spec.mjs:60-71`
- `tests/e2e/functional/spaceAi.spec.mjs:60-103`
- `tests/browser/specs/indentation.mjs:41-89,210-294`
- `tests/browser/specs/editingBehavior.mjs:82-175`
- `tests/browser/specs/blockCreation.mjs:38-105,134-222`
- `packages/markdown-engine/shortcutsDetect.ts:28-39,83-88,213-229`
- `src/features/block-editor/model/usePlaygroundBlockEditor.ts:974-982,997-1002,1153-1160`
- `src/features/block-editor/model/usePlaygroundBlockEditor.ts:1230-1243,2037-2053`
- `src/features/block-editor/ui/BlockEditorSurface.tsx:916-942`
- `src/features/slash-commands/model/useSlashSelect.ts:412-433`
- `src/shared/ui/assets/collectionSlashItems.ts:24-68`
- `src/features/slash-commands/model/slashMenuCatalog.tsx:99-198,207-359,373-466`
- `src/features/slash-commands/model/slashMenuFilter.ts:31-73`
- `src/features/slash-commands/ui/SlashCommandMenu.tsx:78-84`
- `src/features/slash-commands/model/sectionSlashCommands.ts:12-56`
- `src/features/slash-commands/model/sysSlashCommands.ts:23-61`
- `src/features/slash-commands/model/embedSlashEntries.ts:34-60`
- `src/shared/lib/embed/embedHints.ts:33-49`, `tests/e2e/functional/whiteboardBlock.spec.mjs:41-53`
- `src/features/slash-commands/model/aiSlashCommands.ts:27-184`
- `src/features/ai/model/chatCommands.ts:33-44`
