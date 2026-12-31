# Oracle APEX skills for AI coding agents

[العربية](README.ar.md) · [Türkçe](README.tr.md)

Two practical skills taken from real project work, written so that Claude Code, other agents, or people can use them in any Oracle APEX application.

| Skill | What it does |
|---|---|
| [apex-responsive-report](skills/apex-responsive-report/SKILL.md) | One interactive report: a table on wide screens, cards on phones, with filters, highlights and hidden columns carried into the cards |
| [apex-ai-report](skills/apex-ai-report/SKILL.md) | Natural-language requests in interactive reports, behind an on/off switch, a monthly budget, a daily limit per user, a usage log and a test set |

## Use
- **Claude Code, all projects:** copy a folder from `skills/` into `~/.claude/skills/`.
- **Claude Code, one project:** copy it into `.claude/skills/` in the repository.
- **Other agents or people:** open `SKILL.md` and follow it. The code is in `files/`.

The names in `files/` are examples: change them to yours. Try everything in a development application first.

## Requirements
- Oracle APEX 26.1 or later (Natural Language Support in interactive reports needs a Generative AI service linked to the application). The responsive report works without AI.
- Universal Theme for the card colours.
- Node.js only if you want to run the unit tests: `node tests/ir-cards.test.js`.

## What was tested
[TESTING.md](TESTING.md) lists what was checked in a live application, what only by unit tests, and the known limits.

## بالعربية
مهارتان عمليتان لأوراكل أبكس:
- **apex-responsive-report:** تقرير تفاعلي واحد يظهر جدولًا على الشاشة الواسعة وبطاقات على الجوال، وتنتقل إلى البطاقات التصفية والألوان والأعمدة المخفية.
- **apex-ai-report:** طلبات باللغة الطبيعية داخل التقرير التفاعلي، مع مفتاح إيقاف وميزانية شهرية وحد يومي لكل مستخدم وسجل استهلاك ومجموعة اختبار.

انسخ مجلد المهارة إلى `~/.claude/skills/`، أو افتح `SKILL.md` واتبع خطواته.

## License
MIT. See [LICENSE](LICENSE).
