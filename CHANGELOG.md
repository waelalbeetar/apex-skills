# Changelog

## 2.1.0 (multilingual branch)
- English, Arabic and Turkish: guard messages from Text Messages with English fallback (`files/messages.sql`), report hint template with words in three languages, test set in three languages, Arabic and Turkish READMEs.
- Card labels and headings with `&APP_TEXT$NAME.`.
- The guard template compiles on a live APEX 26.2.2 database.

## 2.0.1 (2026-12-31)
- Cards: titles and values inherit the card colour, so they stay readable on dark theme styles (found in a live test).
- `irAutoView`: only real view buttons (report, icon, detail, chart, group by, pivot) are remembered as the user's choice.
- `IR_CARD_STYLE`: `c_auth` may be null for pages without an authorization scheme.
- TESTING.md: results of the live test on a car rental application.

## 2.0.0 (2026-12-31)
### apex-responsive-report
- Cards now evaluate `like`, `not like`, `regexp_like` (with Oracle POSIX classes), `not between`, `is in the next` and `is not in the next`.
- "In the last / next" uses local time, calendar months and an upper bound, as the report does.
- Arabic-Indic and Persian digits, Arabic separators and currency signs are read as numbers.
- New `data-v` attribute: check the rule on a machine value while the card shows any format.
- Highlight text colour by WCAG contrast. A font colour that would be unreadable on a dark theme becomes a stripe.
- View buttons found by `data-view` or by `<static id>_<view>_view`. Default phone width 768px.
- CSS: fallbacks outside Universal Theme, card background from the theme for dark styles, `.irc-body` for long text.
- `IR_CARD_STYLE`: safe when no report was viewed yet, writes JSON straight to the response.
- Unit tests: `tests/ir-cards.test.js` (no packages).
### apex-ai-report
- `closed_reason` tells the plain twin why the assistant is closed.
- Requests longer than `max_prompt_chars` are refused before they cost anything.
- E-mail addresses are masked as well as long numbers.
- Steps to read the handler types of your APEX version before compiling; trap about application-wide handlers.

## 1.0.0
- First version of both skills.
