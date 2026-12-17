# Formulas and rollups

Use a Formula to compute a value from the current row. Use a Rollup to aggregate a target
property across linked records. For calculations over a filtered view, use a column footer
or a dashboard Number tile.

## Enter an expression

Open a Formula column and choose **Edit formula**. Insert fields from the property list.
Use **Preview with** to select a record. Check a blank input and a boundary case before
choosing **Done**. Recheck the saved cells.

- Use `prop("Field name")` with exact spelling and case. A missing name can read as empty.
  Select and Status return labels, Multi-select returns labels in a list, and Relation
  returns linked titles. Compare `prop("Status") == "Done"`.
- Write numbers, double-quoted strings and `true` or `false`. Use parentheses and
  `+ - * / % ^` for arithmetic, `== != < <= > >=` for comparisons and `and or not` for logic.
  Use `^` for powers. Call functions as `sum([2, 4])`. Dot-method syntax fails.
- Branch with `if(test, yes, no)` or `ifs(test, result, test, result, fallback)`.
  Guard division with `if` so the invalid branch does not run.
- Bind once with `let(n, 2, n * 3)`. For several names use `lets(x = 2, y = 4, x + y)`.
  The editor's comma-only `lets` signature fails. Stay in native mode for these bindings.
- Pass a function to a list operation, as in `map([1, 2], x => x * 2)`. A leading string
  or identifier inside brackets triggers property lookup. To construct a list of words,
  use `split("low,high", ",")`.

### Optional spreadsheet syntax

A leading `=` switches on rewriting. In this mode `=IF([Total Price] = 0, 0, 1)` becomes
`if(prop("Total Price") == 0, 0, 1)`. The rewriter maps `<>` to `!=` and `&` to `+`.
It maps `AVERAGE`, `CONCATENATE`, `LEN`, `CEILING` and `POWER` to `mean`, `concat`, `length`,
`ceil` and `pow`. Without the leading sign, use native names directly.

## Recipes

Use a date-only Due field and Number fields Done and Total. The date examples count whole
days from UTC midnight. Check the boundary with real rows if the field includes a time.
`today()` is the UTC date: west of UTC it turns to tomorrow during the evening, east of UTC
it stays on yesterday just after midnight. Expect a one-day difference during those hours.

**Days left** returns a blank for no deadline, zero today and a negative number for past days.

```text
if(empty(prop("Due")), "", dateBetween(prop("Due"), today(), "days"))
```

**Due soon** includes today through seven days from today and excludes missing or past dates.

```text
if(empty(prop("Due")), false,
  let(d, dateBetween(prop("Due"), today(), "days"), d >= 0 and d <= 7))
```

**Progress as a percentage** returns 67 for two of three. This example treats a missing
input or nonpositive total as zero progress and allows results above 100.

```text
if(empty(prop("Done")) or empty(prop("Total")) or prop("Total") <= 0,
  0, round(100 * prop("Done") / prop("Total")))
```

## Native function catalogue

Use the engine's names and case. The README's `avg`, `len` and `dateFormat` fail in native
mode. Use `mean`, `length` and `formatDate`. The editor also suggests unavailable functions
such as `name`, `email`, `week`, `formatNumber`, `add`, `subtract`, `multiply` and `divide`.

| Family | Calls and special forms |
| --- | --- |
| Properties and control | `prop`, `if`, `ifs`, `let`, `lets` |
| Logic | `empty`, `not`, `and`, `or` |
| Comparisons | `equal`, `unequal`, `larger`, `smaller`, `largerEq`, `smallerEq` |
| Conversion | `toBoolean`, `toString`, `toNumber`, `typeof`, `format` |
| Text | `concat`, `join`, `substring`, `slice`, `length`, `contains`, `split` |
| Case and spacing | `lower`, `upper`, `trim` |
| Match and replace | `test`, `match`, `replace`, `replaceAll` |
| Padding and repetition | `padStart`, `lpad`, `padEnd`, `rpad`, `repeat`, `repeat_text` |
| Presentation | `link`, `style`, `unstyle`, `encode`, `id` |
| Arithmetic | `abs`, `ceil`, `floor`, `round`, `max`, `min`, `mod`, `sign` |
| Unary operations | `unaryMinus`, `unaryPlus` |
| Powers and logs | `sqrt`, `cbrt`, `pow`, `exp`, `ln`, `log10`, `log2` |
| Constants and angles | `pi`, `e`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan` |
| Dates | `now`, `today`, `date`, `timestamp`, `fromTimestamp`, `parseDate`, `formatDate` |
| Date arithmetic | `dateAdd`, `dateSubtract`, `dateBetween`, `dateRange`, `dateStart`, `dateEnd` |
| Date parts | `year`, `month`, `day`, `hour`, `minute`, `weekday`, `dayOfWeek` |
| List search | `filter`, `find`, `findIndex`, `some`, `every`, `includes` |
| List operations | `map`, `reduce`, `fold`, `flat`, `sort`, `reverse`, `unique` |
| List access | `at`, `index`, `first`, `last` |
| Aggregates | `sum`, `count`, `size`, `average`, `mean`, `median` |

- Put the separator first in `join(", ", prop("Tags"))`. Both `slice` and `substring`
  operate on text with a zero-based start and exclusive end.
- `date(year, month, day)` constructs a date. `day` gives the day of the month.
  `weekday` uses Sunday = 0. Format with `formatDate(today(), "YYYY-MM-DD")`.
  `dateBetween(a, b, "days")` subtracts b from a and truncates partial days toward zero.
- `count` counts nonempty list elements. `mean([2, 4, 6])` returns 4.
  Do not use `id()` as a unique key. With no arguments it returns the text `id`.

## Rollup calculations

In **Edit rollup**, choose an existing Relation, a target property, **Calculate**, then
**Display as** for numeric results (number, bar or ring). Save and compare to the related
rows. Missing and archived records are skipped.

| Purpose | Function IDs |
| --- | --- |
| Show values | `show_original`, `show_unique` |
| Count related records | `count_all` (stored alias `count`) |
| Count values | `count_values`, `count_unique_values`, `count_empty`, `count_not_empty` |
| Percent of values | `percent_empty`, `percent_not_empty` |
| Numeric summary | `sum`, `average`, `median`, `min`, `max`, `range` |

`count_all` counts records before flattening. Value calculations flatten lists one level.
For empty and filled counts, false, missing, null and empty text count as empty. Zero counts
as filled. For a linked Done checkbox, `percent_not_empty` gives the rounded percentage
checked. `range` is maximum minus minimum. Use `average` for rollups and `avg` for Number tiles.

## Diagnose a result

| Cell or preview shows | Cause and check |
| --- | --- |
| `#ENGINE_UNAVAILABLE` | Any failure except the budget: a syntax error (`**`, unbalanced brackets, comma-only `lets`, a dot call), an unknown or mis-cased function, a wrong argument type, division by zero, or the engine not loaded. Preview `1 + 1`. If it shows 2, the engine works and the expression is wrong: remove parts until it evaluates |
| `#BUDGET_EXCEEDED` | Reduce list work and nesting, then preview again |
| `#ERROR` (preview only) | No preview record or no database. Select a record |
| Empty | Misspelled or mis-cased `prop` name, a missing input, a self-reference, or a chain deeper than 8 |
| Stale time result | Cached inputs keep `today()` or `now()` fixed until an input changes. Reload |

## Sources

- `src/shared/notion-database-sys/src/components/FormulaEditorPanel.tsx:108,162`
- `src/shared/notion-database-sys/src/components/useFormulaEditorPanel.ts:72,92,103`
- `src/shared/notion-database-sys/src/components/formulaEditor/catalogData.ts:45,68,102,117,124`
- `src/shared/notion-database-sys/src/lib/formula/desugarFormula.ts:37,70,118`
- `src/shared/notion-database-sys/src/lib/formula/formulaCache.ts:19`
- `src/shared/notion-database-sys/src/lib/engine/README.md:145,163,175`
- `src/shared/notion-database-sys/src/lib/engine/bridge.ts:59,136,199`
- `src/shared/notion-database-sys/src/lib/engine/bridgeTypes.ts:50`
- `src/shared/notion-database-sys/src/lib/engine/src/lexer.rs:111,322`
- `src/shared/notion-database-sys/src/lib/engine/src/parser.rs:193,322,431,482,535`
- `src/shared/notion-database-sys/src/lib/engine/src/compiler.rs:246,317,337,366,402,438,478`
- `src/shared/notion-database-sys/src/lib/engine/src/vm.rs:150,257,347`
- `src/shared/notion-database-sys/src/lib/engine/src/functions/mod.rs:39,67,91,112,134,149`
- `src/shared/notion-database-sys/src/lib/engine/src/functions/text.rs:31,55,229,379`
- `src/shared/notion-database-sys/src/lib/engine/src/functions/math.rs:56`
- `src/shared/notion-database-sys/src/lib/engine/src/functions/date.rs:27,85,165,241,280,313,379`
- `src/shared/notion-database-sys/src/lib/engine/src/functions/array.rs:57,223,374,389`
- `src/shared/notion-database-sys/src/store/slices/cellValues.ts:32,76,113,134`
- `src/shared/notion-database-sys/src/store/slices/computedSlice.ts:157`
- `src/shared/notion-database-sys/src/store/slices/storeHelpers.ts:174`
- `src/shared/notion-database-sys/packages/contract-types/src/index.ts:179,416`
- `src/shared/notion-database-sys/src/components/RollupEditorPanel.tsx:90,142`
- `src/shared/notion-database-sys/src/utils/rollup.ts:22`
