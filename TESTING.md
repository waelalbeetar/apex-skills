# What was tested

Honest notes on what was checked and how. Update this file whenever you test something new.

## apex-responsive-report
| Check | How | Result |
|---|---|---|
| Rule matching for every supported operator, Arabic digits, dates "in the last/next", empty values, edge values | `node tests/ir-cards.test.js` (63 checks) | Pass |
| Readable text colour on 10 highlight backgrounds, light and dark (WCAG 4.5:1) | same unit test | Pass |
| Numeric row highlight, hidden columns and reset carried into the cards (v1) | live APEX 26.2 application | Pass |
| Text, date, range, empty-value and cell rules in the cards (v1) | simulated page only | Pass |
| v2 in a live APEX 26.2 application (27 vehicles): row rule `Daily Price > 180` on a currency-formatted column, `like 'BMW%'`, date `is in the last 30 days` with `data-v` on a DD-MON-YYYY display | live, 2026-12-31 | Pass: cards match the table |
| Phone view picked automatically, user's choice not overwritten | live page with the media query emulated (the browser window could not be narrowed) | Pass |
| Dark colours | live page with dark Universal Theme variables injected (not a saved dark theme style) | Found and fixed: card titles kept the theme's dark heading colour. Highlighted cards measured 9.9:1 and 17.3:1 |
| `regexp_like` in a live application | not yet | Open |
| A saved dark theme style (for example Vita - Dark) | not yet | Open |

## apex-ai-report
| Check | How | Result |
|---|---|---|
| 14 Arabic requests on an 11-column report | live APEX 26.2 with Claude through the APEX AI service | 13 correct, 1 too narrow (hint did not define "high") |
| Guard design (switch, budget, log) | live APEX 26.2 | Worked |
| This guard template | compiled on a live APEX 26.2.2 database (as VR_AI_GUARD), against the real APEX_AI handler types | Valid; `closed_reason` returned OFF with the switch off |
| Refusal on a live APEX 26.2.2 application: switch on, price 0 (closed reason NO_PRICE), one Arabic request from the AI search box | live, 2026-12-31 | Refused; the usage log stayed empty; switch closed again. APEX showed its generic error, not the guard's message |
| `max_prompt_chars` and the e-mail mask on a live application | not yet | Open |

## Known limits
- `regexp_like` runs in JavaScript: back-references and Oracle match flags are not translated.
- "In the last / next" in the cards uses the browser's time zone; the report uses the database session's.
- Computed columns and control breaks do not reach the cards.
- A phone number typed with spaces between digit groups is not masked by the guard.
