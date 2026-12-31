---
name: apex-ai-report
description: Turn on natural-language requests in an Oracle APEX interactive report safely, with an on/off switch, budget, usage log and a test set in the user's language. Use when asked to add AI search to APEX reports, to let users ask a report in their own words, or to measure what it costs.
---
# Natural-language requests in an APEX interactive report

APEX 26.1 and later (Natural Language Support in the report's Search attributes) can turn a typed sentence into filters, highlights, sorts, breaks, groups and charts. The feature is native. The work is in the guard around it: who may use it, what it may cost, and proof that it stops when it is off.

## What leaves the database
Per the Oracle documentation, report rows are not sent. Column names, column hints, reference lists and the words the user types are sent. So:
- never attach a reference list that holds people's names;
- tell users beside the search field not to type names;
- mask e-mail addresses and long digit runs (IDs, phone numbers) in the request handler. Cover every digit set your users type: `[0-9]` alone lets Arabic and Persian digits through. A phone number typed with spaces between groups is not caught; tell users not to type contact details.

Check the current documentation before you repeat this promise to anyone.

## Steps
1. **Build the report first**, with AI off, and test it with real users of the page.
2. **Describe it.** Write a report hint in the users' language: what one row is, other names people use for it, and what an empty column means. Write a hint for each ambiguous column. For an ordered list, name the order and what words such as "high" include.
3. **Keep a plain twin.** The AI setting is fixed per region, so make two regions with the same query: AI on (condition: `ai_report_guard.allowed_yn = 'Y'`) and AI off (the opposite). When AI is off, users keep the same report. `ai_report_guard.closed_reason` tells you why (`OFF`, `NO_PRICE`, `BUDGET`, `USER_LIMIT`, `ERROR`), so the plain twin can show one line such as "The assistant has reached its monthly budget".
4. **Install the guard** from `files/ai_report_guard.sql`: a request handler that refuses, masks and limits the length, and a response handler that logs tokens and cost. Before you compile, read the handler types in your APEX version: `select text from all_source where name = 'APEX_AI' and type = 'PACKAGE' and owner like 'APEX%' and lower(text) like '%handler%' order by line;` and adjust any field name that differs (`invocation`, `request.messages`, `response.input_tokens`). Fill the prices in `ai_settings`: with a price of 0 the guard stays closed on purpose.
5. **Link in one save.** Shared Components > AI Attributes: the AI service and both handlers together, so that there is never a moment without a guard. The person who owns the API key types it. Never read, copy or print it.
6. **Prove the refusal.** With the switch off, send a request from a page that still shows the AI region. It must be refused and the log must stay empty. If a request gets out, unlink the service at once.
7. **Switch on for a test account**, send one request, and check the log. If nothing is logged, the budget is blind: switch off and stop.
8. **Run the test set** in `files/prompts.tsv`, resetting the report between requests. Set a cost ceiling before you begin.
9. **Switch off** and confirm it. Opening it for real users is the owner's decision.

## More than one language
The same report can take requests in English, Arabic and Turkish (or any set of languages):
- **Hint:** write the report hint once, in English, and list the words users type in each language next to the column and value they mean. See `files/report-hint-template.md`.
- **Messages:** the guard reads `AI_GUARD_CLOSED` and `AI_GUARD_TOO_LONG` from Shared Components > Text Messages in the session language, and falls back to English. `files/messages.sql` creates them, with the page notes `AI_SEARCH_NOTE` and `AI_SEARCH_OFF`, in the three languages. Show the notes with `&APP_TEXT$AI_SEARCH_NOTE.` in a static region.
- **Test set:** `files/prompts.tsv` has every request in the three languages. Run each language, not only the first.
- **Translated applications:** text messages work in the primary and in every translated application. A new page reaches a translated application only after you seed and publish the translation again.

## What to expect
One trial, 11 columns, 12 rows, Arabic requests, Claude Sonnet 5 through the APEX AI service:
- 14 of 14 requests produced a sensible setting or a correct refusal. One was too narrow: "high need" kept one of two high levels, because the hint did not define "high".
- A "why did this increase?" question was declined, with no invented answer.
- Each request took 1 to 3 model calls, about 28,000 input tokens each, 2 to 20 seconds for the first call, and about 0.12 USD in total. The size comes from the tool definitions APEX sends, not from the rows.
- In the Detail (card) view, filters applied, but highlights and hidden columns did not. The skill `apex-responsive-report` carries them into the cards.

These are figures from one small trial. Measure your own.

## Traps
- A log ordered by ID can look incomplete on a clustered database, because each node caches its own sequence values. Order by time.
- Count the first call against the user's limit, and later calls of the same request against the budget only. Otherwise a request can stop half way.
- An empty result can be right. Check the data before you call it an error.
- Convert spending limits to requests for the owner: a budget of 20 USD is about 160 requests at 0.12 USD.
- The handlers in AI Attributes apply to the whole application. If other pages of the same application call the AI service, the switch and the budget close them too. Decide that before you link the guard, and test those pages as well.
- A request handler error is the refusal, but APEX 26.2 shows its own "An unexpected error occurred" in the assistant panel, not your message. To show yours, add an error handling function (Application Definition > Error Handling) that returns your text when `p_error.ora_sqlcode` is -20100 or -20101, and say beside the search field when the assistant is closed.

## Tested
See `TESTING.md` in the repository for what was checked live and what is still open.
