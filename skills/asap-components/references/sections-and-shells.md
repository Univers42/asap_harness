# Sections, Page Shells, Templates, and Starter Kits

ASAP ships four layers of pre-built structure: slash-menu **sections** (reusable page bands),
slash-menu **page shells** (empty region layouts), **catalogue templates and shells** (full pages
and dashboards), and **workspace starter kits** (new-workspace onboarding sets).

## Slash-menu sections (20) and page shells (4)

Both groups appear in the `/` menu only when `osio.layout.modes` is enabled (`Sections`,
`Page shells`, and `My sections` for user-saved section templates). Selecting an entry expands
into ordinary blocks and containers (`column_list`, `layout`, headings, cards).

### Reusable sections (20)

| Section id | Label | Job |
| --- | --- | --- |
| `nav` | Navigation bar | Site name, links, and one action |
| `hero` | Hero | Headline, lead, two actions, and a picture |
| `page-header` | Page header | Eyebrow, title, and summary |
| `feature-grid` | Feature grid | Features as cards in a grid |
| `bento` | Bento grid | One large tile beside small ones |
| `logo-cloud` | Logo cloud | A row of logos |
| `testimonials` | Testimonials | Quotes with names and roles |
| `stats` | Stats | Key numbers over their labels |
| `cta` | Call to action | One clear ask on its own band |
| `pricing` | Pricing | Plans side by side |
| `faq` | FAQ | Questions with folded answers (toggles) |
| `team` | Team | Portraits, names, and roles |
| `contact` | Contact | Ways to reach you and an action |
| `newsletter` | Newsletter | A sign-up band |
| `post-list` | Post list | Recent posts as cards |
| `content` | Content | A long-form body to write in |
| `gallery` | Gallery | A grid of pictures with captions |
| `timeline` | Timeline | Steps or milestones in order |
| `comparison` | Comparison | Two options point by point |
| `footer` | Footer | Link groups and the small print |

### Empty page shells (4)

Each inserts a full-page `layout` block with named regions:

- **Two sidebars** (`shell-two-sidebars`): header, two sticky sidebars, main column, and footer
- **Left sidebar** (`shell-left-sidebar`): header, sticky left sidebar, main column, and footer
- **Right sidebar** (`shell-right-sidebar`): header, main column, sticky right sidebar, and footer
- **Header and footer** (`shell-header-footer`): header, one wide main column, and footer

## Template catalogue: dashboards (16) and page shells (37)

Offered only when the build has `osio.layout.modes` on (off by default; production reads it at
build time). With it off, the catalogue lists nothing.

- **16 workspace/dashboard templates** (each pairs a layout with seeded databases and views):
  - *Work:* `Project tracker`, `CRM pipeline`, `OKRs`, `Inventory`, `Product roadmap`
  - *Team:* `Sprint board`, `Content calendar`, `Support desk`, `Team wiki home`
  - *Personal:* `Habit tracker`, `Reading list`, `Personal finance`, `Travel planner`,
    `Event planner`, `Job search`
  - *School:* `Student semester`
- **37 whole-page shells** (section-composed starting points without databases): `Profile`,
  `Landing page`, `Portfolio`, `Docs page`, `Blog post`, `About`, `Pricing`, `Changelog`,
  `Link in bio`, `Resume / CV`, `Event`, `Contact`, `Product launch`, `App landing`, `Team`,
  `Services`, `Agency`, `Case study`, `Blog index`, `Docs / wiki home`, `Knowledge base`, `FAQ`,
  `Personal home`, `Webinar`, `Course`, `Newsletter`, `Product`, `Catalogue`, `Restaurant`,
  `Recipe`, `Gallery`, `Dashboard`, `Roadmap`, `Meeting notes`, `Careers`, `Coming soon`,
  `404 page`.

Six template pages ship in the seed set: Student Dashboard, To-Do List, Class Notes, Grade
Calculator, Club Homepage, Resume. Whether they appear in a real account (rather than the demo
seed) is unverified.

## Workspace starter kits (3 intents)

New workspaces seed 4 starter pages based on onboarding intent:

- **Work:** `Getting Started`, `Projects`, `Company Goals`, `Meeting Notes`
- **Personal:** `Home`, `Tasks`, `Reading List`, `Journal`
- **School:** `School Dashboard`, `Class Notes`, `Assignments`, `Research`

## Sources

- `src/data/templates/sections/sectionIndex.ts:15-45`
- `src/features/slash-commands/model/sectionSlashCommands.ts:12-58`
- `src/data/templates/catalogue/index.ts:33-98`
- `src/data/templates/catalogue/shells/shellIndex.ts:13-51`
- `src/data/templates/index.ts:16-21`
- `src/features/workspace-onboarding/model/starterKits.ts:19-107`
- `src/shared/config/featureFlags.ts:266-269`
- `src/features/templates/model/catalogueGate.ts:18`
