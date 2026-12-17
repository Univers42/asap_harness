# Views, filters and groups

Choose **Add view** beside the tabs. Select a layout, then open **View settings**.
A new tab starts with all properties visible, no filters and no sorts. Configure it
independently. Edits to the underlying records are shared.

## Pick a layout

| View | Use it for | Set first |
| --- | --- | --- |
| Table | Edit and compare records | Visible columns, order and widths |
| Board | Move work through stages | Group by Status or a Select |
| Gallery | Browse visual records | Card preview and size |
| List | Scan names and a few tags | Show only useful properties |
| Chart | Compare categories or show a trend | X property and Y calculation |
| Dashboard | Combine metrics and views | Backing views and widget rows |
| Timeline | Schedule work over a span | Start, optional end and zoom |
| Feed | Read updates as articles | Byline, icon and property wrapping |
| Map | Locate sites or compare density | Place, display mode and optional weight |
| Calendar | Track events and deadlines | Date field and calendar mode |

### Tables and cards

- **Table.** Choose default or minimal style. Set vertical lines, row numbers and wrapping.
  Use column footers for counts, numeric summaries, date extremes or the checked percentage.
  To drag rows into a manual order, clear sorts and grouping first.
- **Board.** Open **Group** even if columns already appear. A new board prefers a Select or
  Status named with “priority”, then a Status, then the first Select or Status. Override it
  for a workflow. Without grouping, the board asks for a property. Text and Checkbox can
  also form columns. Avoid Title, Formula, Rollup, Relation and ID. Set card preview, size
  and wrapping. Dragging a card between status columns changes the record's status.
- **Gallery.** Use a grid or a horizontally scrolling carousel. Choose no preview, page cover,
  properties or page content. Set card size (small, medium, large or XL), media fit, page
  icons and wrapping. Card clicks open the page unless `use_template` is set and the host
  supplies a template action.
- **List.** Use **Property visibility** to keep a few fields beside the title. Empty tags
  are omitted. Toggle page icons and group long lists by section.
- **Feed.** Set `showAuthorByline`, `showPageIcon` and `wrapProperties`. The byline reads
  the first `user` property. The picker cannot add one and a Person column does not feed it,
  so in a database made in the editor the byline stays empty. The action bar uses the bridge
  for comments, reactions and sharing.

### Dates and locations

- **Calendar.** Set `showCalendarBy` to a Date or Due date property. An invalid choice falls
  back to the first eligible field. A paired end makes a span. Rows without a valid start
  stay off the calendar, so check for missing dates in Table. Pick month, week, day or
  agenda. Set weekends, a Monday or Sunday start and month week numbers. `calendarMode`
  takes precedence over the older `showCalendarAs`.
- **Timeline.** Pick Date or Due date for `showTimelineBy`. Set `timelineEndBy` to an end
  field or `none` for single dates. Without an explicit end, the view can use the start
  field's pair or an automatically chosen end. Use day, week or month zoom. Toggle the
  adjacent table for more detail.
- **Map.** Set `mapBy` to a Place field or the first Place is used. Choose pins, clusters,
  heat or bubbles. Set `mapSizeBy` to a Number for heat intensity or bubble size, or leave
  it unset for counts. Check for unresolved addresses before interpreting missing points.

### Summaries

- **Chart.** In **View settings**, pick the chart type, X axis, Y calculation and optional
  Y **Group by** for series. Set date grouping for time, then check visible groups, range,
  legend, data labels and filters. Use one chart for one comparison.
- **Dashboard.** Use **Edit layout** and **Add widget** to arrange Number, Chart, Records,
  Insights or embedded views. Set **Filters** for shared constraints. Check each source,
  since a dashboard filter applies only to a matching property name and type.

## Control the records shown

1. **Filter.** Choose a property, operator and value where required. Use `and` to require
   every rule or `or` to accept any match. The local view evaluator skips incomplete rules
   and rules on deleted columns. Clear search before checking whether a filter works.
2. **Sort.** Add keys in priority order, for example Due ascending then Estimate descending.
   The first unequal key decides the order. The local evaluator breaks ties by creation
   time. With no sorts it uses manual order, then creation order.
3. **Group.** Set the grouping property, hide unwanted groups and choose alphabetical or
   manual order where offered. Board uses columns. Calendar and Timeline filter through a
   sidebar. Gallery, List and Feed can use stacked sections or the sidebar. A stored
   `subGrouping` holds a second property ID. Do not rely on a nested layout.
4. **Conditional color.** Put the most specific exception first because the first matching
   rule wins. Use gray, red, orange, yellow, green, blue, purple or pink.
5. **Check the scope.** A load limit controls paging. It cannot protect sensitive rows.
   Changing **Source** rebinds one unlocked view. Properties are matched by ID, then by
   compatible name and type. Unmatched filters and sorts drop out. Recheck all constraints.

### Filter operators

| Condition | Operator IDs |
| --- | --- |
| Equality | `equals`, `not_equals` |
| Text or membership | `contains`, `not_contains`, `starts_with`, `ends_with` |
| Presence | `is_empty`, `is_not_empty` |
| Numeric comparison | `greater_than`, `less_than`, `greater_than_or_equal`, `less_than_or_equal` |
| Date boundary | `is_before`, `is_after`, `is_on_or_before`, `is_on_or_after` |
| Date window | `is_between`, `is_relative_to_today` |
| Checkbox | `is_checked`, `is_not_checked` |

For local evaluation, `is_between` includes the start and end days. `is_relative_to_today`
checks equality with today. For a coming week, specify both bounds. Empty means missing,
null, an empty string or an empty array. A zero or unchecked box is a value.

## Sources

- `src/shared/notion-database-sys/packages/contract-types/src/index.ts:85,99,375,585,686`
- `src/shared/notion-database-sys/src/components/topBar/constants.tsx:48`
- `src/shared/notion-database-sys/src/components/topBar/ViewTabsRow.tsx:195,214`
- `src/shared/notion-database-sys/src/components/viewSettings/MainSettingsScreen.tsx:62,86`
- `src/shared/notion-database-sys/src/components/views/table/TableView.tsx:60,139,197`
- `src/shared/notion-database-sys/src/components/views/table/columnCalculation.ts:46`
- `src/shared/notion-database-sys/src/components/views/board/BoardView.tsx:34,64,88,103,127`
- `src/shared/notion-database-sys/src/components/views/gallery/GalleryView.tsx:58`
- `src/shared/notion-database-sys/src/components/views/gallery/cardClick.ts:16`
- `src/shared/notion-database-sys/src/components/views/list/ListView.tsx:44,57,81`
- `src/shared/notion-database-sys/src/components/views/feed/FeedView.tsx:108,116,225`
- `src/shared/notion-database-sys/src/components/views/calendar/CalendarView.tsx:86,190`
- `src/shared/notion-database-sys/src/components/views/calendar/model/calendarEvents.ts:22,61`
- `src/shared/notion-database-sys/src/components/views/timeline/timelineConfig.ts:121`
- `src/shared/notion-database-sys/src/components/views/timeline/TimelineView.tsx:62,173`
- `src/shared/notion-database-sys/src/components/views/map/MapView.tsx:64,98`
- `src/shared/notion-database-sys/src/components/viewSettings/ChartScreens.tsx:93,117`
- `src/shared/notion-database-sys/src/components/views/dashboard/notion/DashboardNotionView.tsx:223`
- `src/shared/notion-database-sys/src/hooks/useViewPages.ts:38`
- `src/shared/notion-database-sys/src/hooks/useViewGrouping.ts:40`
- `src/shared/notion-database-sys/src/hooks/useViewPager.ts:15`
- `src/shared/notion-database-sys/src/store/slices/computedSlice.ts:88`
- `src/shared/notion-database-sys/src/store/sources/bindViewSource.ts:42`
- `src/shared/notion-database-sys/src/lib/sourceRemap.ts:13,94`
- `src/shared/notion-database-sys/src/lib/filter/evaluateFilter.ts:99,126,160`
- `src/shared/notion-database-sys/src/lib/filter/filterHelpers.ts:41`
- `src/shared/notion-database-sys/src/lib/conditionalColor.ts:42,70`
