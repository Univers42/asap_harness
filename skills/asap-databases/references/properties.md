# Database properties

In Table, click **Add property** at the end of the headers. Search **Select type**, pick a
type and enter a distinct **Property name**. Reopen the column header to edit its settings.
Use **Hide in view** to remove a column from one layout while keeping its data and formulas.

## Choose a field

The schema has 27 types. The table picker offers 22. Keep the existing title and recognize
the four source-specific types below when working with an existing schema.

| Basic type | Store | Use in a view |
| --- | --- | --- |
| `text` | Free text | Notes in Table or a short label in List |
| `number` | A quantity such as Estimate | Numeric footer, chart aggregate or map weight |
| `select` | One option | Board columns, chart categories or a filtered count |
| `multi_select` | Several options | Tags in List or Gallery, membership filters |
| `status` | One stage with grouped options | Board workflow or chart breakdown |
| `date` | A date, optionally paired with an end | Calendar, Timeline or a chart date axis |
| `person` | People | Show responsibility in Table or on cards |
| `files_media` | Attachments | Show files in Table. A Gallery cover is a page setting |
| `checkbox` | True or false | Checked filter, checked percentage or a Number tile |
| `url` | A link | Resource list |
| `phone` | A phone field | Contact table |
| `email` | An email field | Contact table |

| Advanced type | Configure | Use in a view |
| --- | --- | --- |
| `relation` | Target database, direction, limit | Link tasks to projects |
| `rollup` | Relation, target field, calculation, display | Total task estimates per project |
| `formula` | **Edit formula**, enter an expression | Per-row result or numeric chart input |
| `button` | **Edit button**, label and actions | Trigger an action from a row |
| `id` | Prefix and auto-increment setting | Display a record identifier in Table |
| `place` | Address and optional numeric `lat`, `lng` | Plot a Map by this field |

| System type | Value | Use in a view |
| --- | --- | --- |
| `created_time` | Creation timestamp | Group new records by date in a chart |
| `last_edited_time` | Update timestamp | Sort a List by recent edits |
| `created_by` | Creator | Inspect authorship in Table |
| `last_edited_by` | Last editor | Review edits in Table |

| Outside the standard picker | How to handle it |
| --- | --- |
| `title` | Keep the mandatory record name. Fresh tables call it Name |
| `user` | Feed reads the first field of this type for its author byline |
| `assigned_to` | Preserve a source's assignee field. Pick Person for a new owner field |
| `due_date` | Eligible for Calendar and Timeline. Use Date for new deadlines |
| `custom` | Preserve the declared data type and constraints when editing a source |

For `custom`, `dataType` is `string`, `integer`, `float`, `boolean`, `timestamp` or `json`.
The schema also allows `defaultValue`, `precision` and `maxLength`. An attached database
can own the column name and type. Respect read-only controls.

## Set options that affect other views

- **Choice fields.** Each option has an `id`, visible `value` and `color`. Pick the option in
  filters. Compare its visible label in a formula, as in `prop("Status") == "Done"`.
  Status groups carry a label, color and member option IDs. Group options by stage.
  Catalogue colors are gray, brown, orange, yellow, green, blue, purple, pink and red.
- **Dates.** Choose date format, time inclusion and reminder as needed. For a span, create
  Start and End as separate Date properties. Pair Start with End via `endPropertyId`.
  Calendar follows the pair. Timeline can override it. Keep the two stored ISO values.
- **Places.** Supply both coordinates when available. Map can look up an address without
  latitude. A row without a resolved coordinate pair has no point.
- **Buttons.** An action list can set a property, add a page, open a URL, notify or call a
  webhook. It supersedes the older single action. Check the target before clicking a button
  because it can change data or send information outside the page.

## Link tasks to a project and sum their estimates

1. Confirm Tasks has a numeric Estimate and both databases are available to the editor.
2. In Projects add a Relation named Tasks. Choose **Edit relation → Related to** and pick
   Tasks. Use **No limit** for many tasks per project or **1 page** for a single link.
   The same database is also available as a target for relationships between its rows.
3. Leave **Two-way relation** off for `one_way` or turn it on for `two_way`. Choose
   **Add relation** or **Save**. If the workflow depends on reverse links, inspect a linked
   task before relying on them. The schema allows a `reversePropertyId`.
4. Link two existing tasks in the project's Tasks cell. Add a Rollup named Total estimate.
   Choose **Edit rollup**, the Tasks relation, Estimate as the target and Sum as the
   calculation. Display as a number and save. Check the result against the two task values.
5. For a formula on the project, `prop("Tasks")` reads related titles. Use the rollup to
   retrieve a total from the other records.

## Sources

- `src/shared/notion-database-sys/packages/contract-types/src/index.ts:14,139,156,201,234,262,489`
- `src/shared/notion-database-sys/src/store/requestedDatabase.ts:37`
- `src/shared/notion-database-sys/src/components/views/table/TableHeader.tsx:73,175`
- `src/shared/notion-database-sys/src/components/views/table/AddPropertyPanel.tsx:32,88`
- `src/shared/notion-database-sys/src/components/PropertyConfigPanel.tsx:151,235,260`
- `src/shared/notion-database-sys/src/components/RelationEditorPanel.tsx:50,92,121,134,143,156`
- `src/shared/notion-database-sys/src/components/RollupEditorPanel.tsx:67,90,123,142`
- `src/shared/notion-database-sys/src/store/slices/cellValues.ts:72,133`
- `src/shared/notion-database-sys/src/components/views/table/columnCalculation.ts:46`
- `src/shared/notion-database-sys/src/components/views/calendar/model/calendarEvents.ts:22`
- `src/shared/notion-database-sys/src/components/views/timeline/timelineConfig.ts:121`
- `src/shared/notion-database-sys/src/components/views/map/MapView.tsx:64,98`
- `src/shared/notion-database-sys/src/components/views/feed/FeedView.tsx:116`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/model/statEntries.ts:25`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/model/widgetEntries.ts:19`
- `src/data/templates/catalogue/builders/options.ts:15`
