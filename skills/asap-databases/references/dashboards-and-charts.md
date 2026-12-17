# Dashboards and charts

Use a Chart view for one comparison. Choose a Dashboard view when the reader needs
numbers alongside a breakdown or the records behind them.

## Build a dashboard

1. Prepare an unfiltered table and any filtered views you want to show. Choose **Add view**
   and **Dashboard**. Select **Edit layout → Add widget**.
2. Pick the tile by the question it answers. The Number, Chart, Records and Insights entries
   use the first eligible view of this database, creating an All records table if needed.
   Inspect that view's filters before interpreting the result.
3. Arrange ordinary rows of **1–4 tiles**. Add a widget to a specific row or start another.
   A row has up to four columns with widths adding to 1. In the layout editor a column can
   stack up to three cards vertically. The dashboard limit is 12 widgets. Choose **Done**.
4. Open **Filters** to narrow the dashboard. Each filter applies to sources with the same
   property name and type. Unmatched filters are skipped. All matching conditions must pass.
5. Check every metric against its backing records. Never type a literal result into a
   dashboard. Name the measure, inspect its calculation and compare the matched count with
   the source total. Watch for blank starter rows and example data.

| Pick | What it shows |
| --- | --- |
| Number | A calculated count, distinct count, sum, average, minimum or maximum |
| Chart | A chart using the backing view's records, with its own chart settings |
| Records | A short list, such as recently edited, highest estimate or earliest deadline |
| Insights | Formula health or relation and rollup analysis |
| This database or another database | An existing view. Dashboards cannot be nested |
| New view | A fresh view for the widget |

**Number.** Use `count` for rows, `distinct` for different values and `sum`, `avg`, `min`
or `max` for numeric fields. The picker offers filtered counts for checked or unchecked
boxes and individual Select or Status options. A tile's `where` filters must all pass in
addition to the view and dashboard filters.

**Chart and Records shortcuts.** Chart starts with a vertical bar counting rows by Select,
Status, Date, Created time or Last edited time. Records presets use a limit of 10 and can
sort by a number or a date. Choose an existing configured view for a specific layout.

**Example.** For a release review, place Count of records, Sum of Estimate and a count
where Status is Done in the first row. Put a status board below. Apply a project filter.
Count the matching cards and compare their estimates with the first two tiles. Check the
Done column against the third. Use the same project field name and type on all sources.

## Configure a chart

1. Choose **Add view → Chart**. Open **View settings → Browse all chart types**.
2. Under **X axis → What to show**, pick a category or date. Set **Date grouping** to Auto,
   Day, Week, Month, Quarter or Year. Check **Sort by**, **Visible groups** and zero omission.
3. Under **Y axis → What to show**, pick **Count (all)** or a Number, Formula or Rollup.
   For a field, select Sum, Average, Median, Min or Max. Check for nonnumeric results because
   the numeric aggregate skips them. For running totals, sort X ascending and use Cumulative.
4. Set Y **Group by** for a series breakdown. Adjust range, reference line, color, legend,
   grid and data labels as needed. Verify one category against a filtered table.

### Preset IDs by family

The registry has 55 presets in 11 families. An unknown ID falls back to `vertical_bar`.
Use the following IDs when inspecting settings. The picker shows readable names.

| Family | Presets | Use for |
| --- | --- | --- |
| Bar | `vertical_bar`, `horizontal_bar`, `waterfall`, `pictorial_bar` | Compare amounts |
| Bar | `lollipop`, `compact_columns`, `thin_bars` | Compare many categories |
| Bar | `grouped_bar`, `stacked_bar`, `percent_bar` | Compare series |
| Bar | `grouped_bar_h`, `stacked_bar_h`, `percent_bar_h` | Series with long labels |
| Line | `line`, `smooth_line`, `step_line`, `line_markers` | Track change |
| Line | `multi_line`, `stacked_line` | Compare trends by series |
| Area | `area`, `smooth_area`, `step_area`, `gradient_area` | Show volume over time |
| Area | `stacked_area`, `percent_area`, `theme_river` | Show changing proportions |
| Pie | `pie`, `donut`, `half_donut`, `rose`, `ring`, `donut_rose` | Show a few shares |
| Scatter | `scatter`, `bubble`, `effect_scatter`, `dot_strip` | Look for outliers |
| Radar | `radar`, `filled_radar`, `radar_polygon`, `polar_bar`, `radial_bar` | Compare profiles |
| Heatmap | `heatmap`, `calendar_heatmap` | Find dense combinations or busy days |
| Hierarchy | `treemap`, `sunburst` | Show relative sizes within groups |
| Flow | `funnel`, `pyramid`, `funnel_compare` | Compare stages |
| Flow | `sankey`, `chord_graph` | Show connections between groups |
| Stat | `number`, `gauge`, `progress_gauge`, `speedometer` | Emphasize one measure |
| Special | `bar_line` | Combine series as bars and a line |

Set Y **Group by** for grouped, stacked, percent and multi-series presets, plus `heatmap`,
`sankey`, `chord_graph`, `funnel_compare` and `bar_line`. Use a date X axis for
`calendar_heatmap`. Set both a date X axis and a series for `theme_river`.

## Shipped dashboard templates

Applying a catalogue template clones its example databases. Inspect the cloned records and
replace examples only as authorized. Each template below includes at least two page regions,
a database with three or more views and a dashboard row.

| Template | Dashboard contents |
| --- | --- |
| Project tracker | Tasks, total estimate, distinct statuses and status board |
| Sprint board | Issues, committed points, work by type chart and sprint board |
| CRM pipeline | Total and average deal value, deal count and stages in use |
| Content calendar | Posts, distinct statuses, publishing calendar and gallery |
| Habit tracker | Habits, total and average streak, distinct areas |
| Reading list | Books, total pages, average rating and distinct genres |
| Student semester | Assignments, average and best grade, distinct courses |
| Personal finance | Net amount, average transaction, largest expense and income |
| OKRs | Key results, average and lowest progress, distinct objectives |
| Support desk | Tickets, average and slowest reply, distinct statuses |
| Inventory | Items, stock total, lowest stock and average unit cost |
| Travel planner | Stops, planned spend, largest expense and distinct cities |
| Team wiki home | Document count, distinct sections and document list |
| Product roadmap | Features, total effort, average impact and distinct quarters |
| Event planner | Tasks, booked budget, largest cost and distinct phases |
| Job search | Applications, average and highest salary, distinct stages |

## Sources

- `docs/superpowers/specs/2026-10-26-dashboard-system-design.md:40`
- `src/shared/notion-database-sys/packages/contract-types/src/index.ts:416,444,467,576,625`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/DashboardNotionView.tsx:129`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/DashboardNotionView.tsx:223`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/AddWidgetPicker.tsx:97,149`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/DashboardRowShell.tsx:201`
- src/shared/notion-database-sys/src/components/views/dashboard/notion/model/dashboardLayout.ts:29
- src/shared/notion-database-sys/src/components/views/dashboard/notion/model/dashboardViewOps.ts:72
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/model/statEntries.ts:25`
- `src/data/templates/catalogue/project-tracker.ts:34-39`
- `src/data/templates/catalogue/sprint-board.ts:34-41`
- `src/widgets/activity-rail/model/railItems.ts:94,106`
- `src/features/templates/model/catalogueGate.ts:20-22`
- `src/shared/config/featureFlags.ts:266-269`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/model/widgetEntries.ts:19`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/StatKpi.tsx:36`
- `src/shared/notion-database-sys/src/hooks/useViewPages.ts:38`
- `src/shared/notion-database-sys/src/components/viewSettings/ChartScreens.tsx:93,117`
- `src/shared/notion-database-sys/src/components/viewSettings/ChartSubScreensX.tsx:24`
- `src/shared/notion-database-sys/src/components/viewSettings/ChartSubScreensY.tsx:21`
- `src/shared/notion-database-sys/src/lib/chart/chartTypeRegistry.ts:29,56`
- `src/shared/notion-database-sys/src/lib/chart/chartTypePresets.ts:21`
- `src/features/templates/model/templateSlice.ts:66`
- `src/data/templates/catalogue/builders/cards.ts:29`
- `docs/superpowers/specs/2026-11-20-template-dashboards-design.md:125`
- `src/data/templates/catalogue/index.ts:33`
- `src/data/templates/catalogue/project-tracker.ts:27`
- `src/data/templates/catalogue/sprint-board.ts:28`
- `src/data/templates/catalogue/crm-pipeline.ts:29`
- `src/data/templates/catalogue/content-calendar.ts:28`
- `src/data/templates/catalogue/habit-tracker.ts:27`
- `src/data/templates/catalogue/reading-list.ts:27`
- `src/data/templates/catalogue/student-semester.ts:28`
- `src/data/templates/catalogue/personal-finance.ts:27`
- `src/data/templates/catalogue/okrs.ts:27`
- `src/data/templates/catalogue/support-desk.ts:27`
- `src/data/templates/catalogue/inventory.ts:27`
- `src/data/templates/catalogue/travel-planner.ts:28`
- `src/data/templates/catalogue/team-wiki-home.ts:27`
- `src/data/templates/catalogue/product-roadmap.ts:27`
- `src/data/templates/catalogue/event-planner.ts:28`
- `src/data/templates/catalogue/job-search.ts:27`
