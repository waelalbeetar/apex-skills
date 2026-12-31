---
name: apex-responsive-report
description: Make an Oracle APEX interactive report show a table on wide screens and readable cards on phones, with filters, highlights and hidden columns carried into the cards. Use when an APEX report is hard to read on a phone, when asked for a card or detail view, or when highlights or hidden columns are missing in the Detail view.
---
# Responsive interactive report for Oracle APEX

One interactive report, two native views: **Report** (table) on wide screens and **Detail** (cards) on phones. No second region, no extra tab, no duplicated query.

Built for APEX 26.x with Universal Theme. Right-to-left and left-to-right safe, light and dark theme styles.

## What carries over to the Detail view
| Report setting | Reaches the cards? |
|---|---|
| Filter, search, sort | Yes, by APEX itself. The user stays in the Detail view |
| Row highlight, cell highlight | No. `ir-cards.js` adds them |
| Hidden columns | No. `ir-cards.js` adds them |
| Computed columns, control breaks | No. Not covered here |
| Group by, chart, pivot | They open as their own view |

## Steps
1. **Column aliases in English.** Keep the query aliases plain (`SUBJECT`, `CREATED_ON`) and put the users' language in each column's Heading. The Detail and Icon templates replace `#ALIAS#`, and a quoted alias in another script stays as raw text in the card.
2. Give the report region a static ID, for example `orders`.
3. In the report attributes turn on **Detail View** and paste the three parts of `files/detail-view.html`. Leave *Show Null Values as* empty so that blank fields collapse.
4. Put `data-c="COLUMN_ALIAS"` on every element that shows a column. Add hidden elements for columns that users may highlight by but that are not on the card. Do not put inline `style` on those elements: the script clears it on each refresh.
5. Dates and numbers: the rule is checked on the text shown, so show dates as `YYYY-MM-DD` and numbers with `.` for decimals. If the page must show another format, add a second column with the machine value and put it in `data-v`, for example `<span data-c="CREATED_ON" data-v="#CREATED_ON_ISO#">#CREATED_ON#</span>` with `to_char(created_on, 'YYYY-MM-DD HH24:MI:SS') created_on_iso` in the query (hide that column in the table).
6. Add `files/ir-cards.css` to the page or the theme.
7. Create an on-demand page process named `IR_CARD_STYLE` from `files/ir_card_style.sql`. Set the authorization scheme name in `c_auth`. It returns only the caller's own report settings, never row data.
8. Add `files/ir-auto-view.js` and `files/ir-cards.js` to *Function and Global Variable Declaration* (or as static files), then in *Execute when Page Loads*:
   ```js
   irAutoView('orders');   // cards at 768px or less, table above
   irCards('orders');      // highlights and hidden columns in the cards
   ```
9. If two regions show the same report (for example with and without AI), call both functions for each and pass one shared `key` to `irAutoView`, so that the user's choice is kept.

## Labels in more than one language
Put card labels and column headings in Shared Components > Text Messages and use them with `&APP_TEXT$NAME.`, for example `<dt>&APP_TEXT$DAILY_PRICE.</dt>` in the Detail template and `&APP_TEXT$DAILY_PRICE.` as the column heading. One page then shows English, Arabic or Turkish by the session language, and the cards follow right to left by themselves.

## Rules
- The screen size picks the first view only. When the user picks a view, keep it for the browser session.
- Keep one report. Do not add an interactive grid or a tab only to get a second look.
- Never rely on colour alone: the highlight chip above the report names the rule.
- Text on a highlight background is picked by WCAG contrast (4.5:1 or better). A font colour without a background that would be unreadable on the card (a dark red on a dark theme) becomes a coloured stripe, and the text keeps the theme colour.
- The first matching rule wins for the row and for each cell, as in the table.

## Operators supported in the cards
`=`, `!=`, `>`, `>=`, `<`, `<=`, `between`, `not between`, `in`, `not in`, `contains`, `does not contain`, `like`, `not like`, `regexp_like`, `is null`, `is not null`, and for dates `is in the last`, `is not in the last`, `is in the next`, `is not in the next`.
- `like` is case sensitive, as in Oracle. `regexp_like` runs as a JavaScript regular expression; Oracle POSIX classes such as `[[:digit:]]` and `[[:alpha:]]` are translated. Back-references and Oracle match flags are not.
- Arabic-Indic and Persian digits and the Arabic thousands and decimal marks are read as numbers.
- "In the last" and "in the next" use the browser's local time and calendar months.

## Traps
- `apex_ir.get_last_viewed_report_id` returns the **base** report. The user's current settings are in the session copy: `base_report_id` + `session_id` + `application_user` in `apex_application_page_ir_rpt`.
- The view buttons are found by `data-view` or by the ID `<static id>_<view>_view`; the markup differs between APEX versions.
- Phone browsers with page zoom report a wider width than you expect. 768px catches them; 640px often does not.
- Hide a column for everyone from the running page (Actions > Columns, then save as the Primary default report). Changing its type to Hidden in Page Designer can fail on save.
- Setting the search field with JavaScript and clicking Go may not apply the search in an automated test. Send a real Enter key.
- Resetting with `RIR` in the URL fails on pages that require a checksum. Use the report's own Reset.
- A long list of columns squeezes the table at 1280px. Set column widths and check that the last column is visible.

## Check before you finish
- 390px and 1280px: no sideways page scroll, last column visible.
- In the cards, add a highlight, hide a column, then reset. The cards must follow each time.
- Compare coloured cards with coloured rows for `score > 70`, including a row that equals 70 and a row with no score.
- Switch the theme style to a dark one and check the contrast of a highlighted card.
- Run `node tests/ir-cards.test.js` after changing `ir-cards.js`.

## Tested
See `TESTING.md` in the repository for what was checked live, what was checked only by unit tests, and what is still open.
