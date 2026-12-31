# What was tested

Honest notes on what was checked and how. Update this file whenever you test something new.

## apex-responsive-report
| Check | How | Result |
|---|---|---|
| Rule matching for every supported operator, Arabic digits, dates "in the last/next", empty values, edge values | `node tests/ir-cards.test.js` (63 checks) | Pass |
| Readable text colour on 10 highlight backgrounds, light and dark (WCAG 4.5:1) | same unit test | Pass |
| Numeric row highlight, hidden columns and reset carried into the cards (v1) | live APEX 26.2 application | Pass |
| Text, date, range, empty-value and cell rules in the cards (v1) | simulated page only | Pass |
| v2 rules (`like`, `regexp_like`, `is in the next`) in a live application | not yet | Open |
| Dark theme style in a live application | not yet | Open |

## apex-ai-report
| Check | How | Result |
|---|---|---|
| 14 Arabic requests on an 11-column report | live APEX 26.2 with Claude through the APEX AI service | 13 correct, 1 too narrow (hint did not define "high") |
| Guard design (switch, budget, log) | live APEX 26.2 | Worked |
| This generic guard template | local database with stand-ins for the APEX_AI types | Compiled and behaved as designed |
| v2 additions (`closed_reason`, `max_prompt_chars`, e-mail mask) on a live application | not yet | Open |

## Known limits
- `regexp_like` runs in JavaScript: back-references and Oracle match flags are not translated.
- "In the last / next" in the cards uses the browser's time zone; the report uses the database session's.
- Computed columns and control breaks do not reach the cards.
- A phone number typed with spaces between digit groups is not masked by the guard.
