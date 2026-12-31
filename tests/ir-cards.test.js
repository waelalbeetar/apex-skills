// Run: node tests/ir-cards.test.js   (no packages needed)
'use strict';
const assert = require('assert');
const ir = require('../skills/apex-responsive-report/files/ir-cards.js');
const now = new Date(2026, 11, 31, 12, 0, 0);          // 31 Dec 2026 12:00 local
let n = 0;
function t(name, rule, value, want) {
  const got = ir.match(rule, value, now);
  assert.strictEqual(got, want, `${name}: ${JSON.stringify(rule)} on "${value}" gave ${got}`);
  n++;
}
const N = (op, e1, e2) => ({ type: 'NUMBER', op, e1, e2 });
const S = (op, e1, e2) => ({ type: 'STRING', op, e1, e2 });
const D = (op, e1, e2) => ({ type: 'DATE', op, e1, e2 });

// numbers, including the edge value, an empty value and Arabic digits
t('gt', N('>', '70'), '71', true);   t('gt edge', N('>', '70'), '70', false);   t('gt empty', N('>', '70'), '', false);
t('ge edge', N('>=', '70'), '70', true);  t('lt', N('<', '70'), '69.5', true);  t('le', N('<=', '70'), '70', true);
t('eq', N('=', '70'), '70.0', true);  t('ne', N('!=', '70'), '71', true);
t('thousands', N('>', '1000'), '1,250.75', true);  t('arabic digits', N('>', '70'), '٨٥', true);
t('arabic separators', N('>', '1000'), '١٬٢٥٠٫٥', true);  t('currency sign', N('>', '70'), '$ 85', true);
t('between', N('between', '10', '20'), '20', true);  t('not between', N('not between', '10', '20'), '21', true);
t('in num', N('in', '1, 2, 3'), '2', true);  t('not in num', N('not in', '1,2,3'), '4', true);
t('null', N('is null'), '', true);  t('not null', N('is not null'), '0', true);

// text
t('eq text', S('=', 'غاضب'), 'غاضب', true);  t('eq text case', S('=', 'Open'), 'open', false);
t('in text', S('in', 'غاضب,قلق'), 'قلق', true);  t('not in text', S('not in', 'غاضب,قلق'), 'راضٍ', true);
t('contains', S('contains', 'rio'), 'Kia Rio sold', true);  t('not contains', S('does not contain', 'rio'), 'Camry', true);
t('like', S('like', 'تويوتا%'), 'تويوتا كامري', true);  t('like underscore', S('like', 'R_O'), 'RIO', true);
t('like case', S('like', 'kia%'), 'Kia Rio', false);  t('like dot literal', S('like', 'a.b'), 'axb', false);
t('not like', S('not like', '%كيا%'), 'تويوتا', true);
t('regexp', S('regexp_like', '^[[:digit:]]{3}-'), '123-AB', true);  t('regexp no', S('regexp_like', '^[[:digit:]]{3}-'), 'AB-123', false);
t('regexp alpha arabic', S('regexp_like', '^[[:alpha:]]+$'), 'إسطنبول', true);
t('regexp bad pattern', S('regexp_like', '(['), 'x', false);

// dates as APEX stores them (YYYYMMDDHH24MISS) against a YYYY-MM-DD display
t('date gt', D('>', '20261230000000'), '2026-12-31', true);  t('date eq', D('=', '20261231000000'), '2026-12-31', true);
t('date between', D('between', '20261201000000', '20261231235959'), '2026-12-15', true);
t('date arabic digits', D('>', '20261230000000'), '٢٠٢٦-١٢-٣١', true);
t('last 7 days', D('is in the last', '7', 'DAYS'), '2026-12-27', true);
t('last 7 days old', D('is in the last', '7', 'DAYS'), '2026-12-01', false);
t('last 7 days future', D('is in the last', '7', 'DAYS'), '2027-01-05', false);
t('not last 7 days', D('is not in the last', '7', 'DAYS'), '2026-12-01', true);
t('next 2 weeks', D('is in the next', '2', 'WEEKS'), '2027-01-10', true);
t('next month calendar', D('is in the next', '1', 'MONTHS'), '2027-01-31', true);
t('last 1 year', D('is in the last', '1', 'YEARS'), '2026-01-15', true);
t('unknown unit', D('is in the last', '1', 'FORTNIGHTS'), '2026-12-30', false);
t('unknown op', S('sounds like', 'x'), 'x', false);

// readable ink and WCAG contrast
assert.strictEqual(ir.ink('#ffff99'), '#111111'); assert.strictEqual(ir.ink('#ff0000'), '#111111');
assert.strictEqual(ir.ink('#800000'), '#ffffff'); assert.strictEqual(ir.ink('#123'), '#ffffff');
assert.strictEqual(ir.ink('rgb(0, 0, 0)'), '#ffffff'); assert.strictEqual(ir.ink('not a colour'), '');
assert.ok(Math.abs(ir.contrast([0, 0, 0], [255, 255, 255]) - 21) < 0.01); n += 7;
// dark theme check: every ink choice must reach 4.5:1 on its own background
for (const bg of ['#ffff99', '#ff0000', '#00ff00', '#0000ff', '#800000', '#808080', '#99ccff', '#ffcc00', '#1e1e1e', '#2d2d2d']) {
  const p = ir.rgb(bg), f = ir.rgb(ir.ink(bg));
  assert.ok(ir.contrast(p, f) >= 4.5, `ink on ${bg} is ${ir.contrast(p, f).toFixed(2)}:1`); n++;
}
console.log(`ir-cards: ${n} checks passed`);
