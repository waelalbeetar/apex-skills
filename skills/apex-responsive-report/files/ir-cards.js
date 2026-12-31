/* ir-cards.js v2
   Carries the row and cell highlights and the hidden columns of an interactive report into its Detail view cards.
   Needs the on-demand process IR_CARD_STYLE and data-c="COLUMN_ALIAS" on the card elements.

   irCards('orders');                         // region static ID
   irCards('orders', { process: 'MY_PROC' }); // other process name

   A card element may carry data-v="..." with a machine value (for example a date as YYYY-MM-DD HH24:MI:SS,
   or a number without separators). Then the shown text can use any format and the rule is checked on data-v. */
(function (w) {
  'use strict';

  /* ---------- values ---------- */
  // Arabic-Indic and Persian digits become 0-9, so the rules work in Arabic and Persian applications
  function western(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }
  // "1,234.50", "١٬٢٣٤٫٥٠", "$ 70" and "70 %" all give a number. "1.234,50" (comma decimals) needs data-v
  function toNumber(s) {
    var t = western(s).replace(/\u066B/g, '.').replace(/[\u066C,\s\u00A0]/g, '').replace(/[^0-9.\-eE+]/g, '');
    if (t === '' || t === '-' || t === '.') { return null; }
    var n = parseFloat(t);
    return isNaN(n) ? null : n;
  }
  // a date as 14 digits YYYYMMDDHH24MISS, the form APEX stores in the highlight rule
  function digits(s) { return (western(s).replace(/\D/g, '') + '00000000000000').slice(0, 14); }
  function stamp(d) {
    function p(n, l) { n = String(n); while (n.length < l) { n = '0' + n; } return n; }
    return p(d.getFullYear(), 4) + p(d.getMonth() + 1, 2) + p(d.getDate(), 2) + p(d.getHours(), 2) + p(d.getMinutes(), 2) + p(d.getSeconds(), 2);
  }
  // now moved by k units, in local time like the shown dates. Months and years use calendar months
  function shift(k, unit, now) {
    var d = new Date((now || new Date()).getTime()), u = String(unit || '').toUpperCase().replace(/S$/, '');
    if (isNaN(k)) { return null; }
    switch (u) {
      case 'MINUTE': d.setMinutes(d.getMinutes() + k); break;
      case 'HOUR': d.setHours(d.getHours() + k); break;
      case 'DAY': d.setDate(d.getDate() + k); break;
      case 'WEEK': d.setDate(d.getDate() + 7 * k); break;
      case 'MONTH': d.setMonth(d.getMonth() + k); break;
      case 'YEAR': d.setFullYear(d.getFullYear() + k); break;
      default: return null;
    }
    return stamp(d);
  }
  // SQL LIKE as a regular expression: % any text, _ one character, case sensitive as in Oracle
  function likeToRegExp(p) {
    var out = '', i, c;
    for (i = 0; i < p.length; i++) {
      c = p.charAt(i);
      if (c === '%') { out += '[\\s\\S]*'; } else if (c === '_') { out += '[\\s\\S]'; } else { out += c.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
    }
    return new RegExp('^' + out + '$');
  }
  // Oracle POSIX classes inside brackets, such as [[:digit:]], become JavaScript classes
  var POSIX = { alpha: '\\p{L}', alnum: '\\p{L}\\p{N}', digit: '0-9', lower: '\\p{Ll}', upper: '\\p{Lu}', space: '\\s', punct: '\\p{P}', blank: ' \\t' };
  function oracleRegExp(p) {
    var src = String(p).replace(/\[:(\w+):\]/g, function (m, n) { return POSIX[n] || m; });
    try { return new RegExp(src, 'u'); } catch (e) {
      try { return new RegExp(src); } catch (e2) { return null; }
    }
  }

  /* ---------- one rule against one shown value ---------- */
  // c: { type: 'NUMBER' | 'DATE' | 'STRING', op, e1, e2 } as IR_CARD_STYLE returns it
  function match(c, raw, now) {
    var v = String(raw == null ? '' : raw).trim(), a = c.e1 == null ? '' : String(c.e1), b = c.e2 == null ? '' : String(c.e2),
        op = String(c.op || '').toLowerCase().replace(/\s+/g, ' ').trim(), type = String(c.type || '').toUpperCase(), t, t2, rx;
    if (op === 'is null') { return v === ''; }
    if (op === 'is not null') { return v !== ''; }
    if (v === '') { return false; }                       // an empty value never matches a comparison, as in SQL
    if (op === 'like' || op === 'not like') { return likeToRegExp(a).test(v) === (op === 'like'); }
    if (op === 'regexp_like' || op === 'not regexp_like') { rx = oracleRegExp(a); return rx ? rx.test(v) === (op === 'regexp_like') : false; }
    if (op === 'contains') { return v.toLowerCase().indexOf(a.toLowerCase()) > -1; }
    if (op === 'does not contain') { return v.toLowerCase().indexOf(a.toLowerCase()) < 0; }
    if (type === 'DATE') {
      if (/^is (not )?in the (last|next)$/.test(op)) {
        var k = parseFloat(western(a)), last = op.indexOf('last') > -1, x = digits(v);
        t = shift(last ? -k : k, b, now); t2 = stamp(now || new Date());
        if (t === null) { return false; }
        var inside = last ? (x >= t && x <= t2) : (x >= t2 && x <= t);
        return op.indexOf(' not ') > -1 ? !inside : inside;
      }
      v = digits(v); a = digits(a); b = digits(b);
    } else if (type === 'NUMBER') {
      v = toNumber(v); if (v === null) { return false; }
    }
    function cast(x) { return type === 'NUMBER' ? toNumber(x) : (type === 'DATE' ? digits(x) : String(x).trim()); }
    var list = a.split(',').map(cast);
    switch (op) {
      case '=': return v === cast(a);
      case '!=': return v !== cast(a);
      case '>': return v > cast(a);
      case '>=': return v >= cast(a);
      case '<': return v < cast(a);
      case '<=': return v <= cast(a);
      case 'between': return v >= cast(a) && v <= cast(b);
      case 'not between': return v < cast(a) || v > cast(b);
      case 'in': return list.indexOf(v) > -1;
      case 'not in': return list.indexOf(v) < 0;
      default: return false;                              // unknown operator: leave the card as it is
    }
  }

  /* ---------- colour and contrast ---------- */
  function rgb(c) {
    var s = String(c || '').trim(), m;
    if (/^#?[0-9a-f]{3}$/i.test(s)) { s = s.replace('#', ''); return [0, 1, 2].map(function (i) { return parseInt(s.charAt(i) + s.charAt(i), 16); }); }
    if (/^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) { s = s.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(s.substr(i, 2), 16); }); }
    m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    if (m) { return [+m[1], +m[2], +m[3]]; }
    if (s && w.document && w.document.body) {             // a colour name such as "yellow": let the browser read it
      var probe = w.document.createElement('i'); probe.style.color = s; w.document.body.appendChild(probe);
      var got = w.getComputedStyle(probe).color; probe.remove();
      m = got.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
      if (m) { return [+m[1], +m[2], +m[3]]; }
    }
    return null;
  }
  function luminance(p) {
    return [0.2126, 0.7152, 0.0722].reduce(function (sum, f, i) {
      var x = p[i] / 255; return sum + f * (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    }, 0);
  }
  function contrast(p, q) { var x = luminance(p) + 0.05, y = luminance(q) + 0.05; return x > y ? x / y : y / x; }
  var DARK = [17, 17, 17], LIGHT = [255, 255, 255];
  // the readable text colour for a background, by WCAG contrast
  function ink(bg) { var p = rgb(bg); if (!p) { return ''; } return contrast(p, DARK) >= contrast(p, LIGHT) ? '#111111' : '#ffffff'; }
  // the colour actually behind a node, walking up past transparent parents
  function behind(node) {
    for (var n = node; n && n.nodeType === 1; n = n.parentElement) {
      var c = w.getComputedStyle(n).backgroundColor, m = c.match(/rgba?\(([^)]+)\)/);
      if (m) { var p = m[1].split(/[\s,\/]+/).map(Number); if (p.length < 4 || p[3] > 0) { return p.slice(0, 3); } }
    }
    return LIGHT;
  }
  function paintNode(node, bg, fg, whole) {
    var f = fg || (bg ? ink(bg) : ''), fp;
    if (bg) { node.style.backgroundColor = bg; }
    if (!f) { return; }
    fp = rgb(f);
    // a font colour alone can be unreadable on a dark theme: then the colour becomes a stripe, the text keeps the theme ink
    if (!bg && fp && contrast(fp, behind(node)) < 4.5) {
      if (whole) { node.style.borderInlineStartColor = f; node.style.borderInlineStartWidth = '6px'; }
      else { node.style.boxShadow = 'inset 0 -3px 0 ' + f; }
      node.classList.add('irc-mark');
      return;
    }
    node.style.color = f;
    if (whole) { node.style.setProperty('--quiet', f); node.style.setProperty('--line', 'color-mix(in srgb,' + f + ' 35%,transparent)'); }
  }

  /* ---------- the region ---------- */
  function irCards(id, o) {
    o = o || {};
    var $ = w.apex.jQuery, el = w.document.getElementById(id), run = 0;
    if (!el) { return null; }
    function paint() {
      var cards = el.querySelectorAll('.irc-card'), my = ++run;
      if (!cards.length) { return; }
      w.apex.server.process(o.process || 'IR_CARD_STYLE', { x01: id }, { dataType: 'json', loadingIndicator: null,
        success: function (d) {
          if (my !== run) { return; }                     // a newer refresh is on its way
          var hl = d.hl || [], cols = d.cols || [];
          Array.prototype.forEach.call(cards, function (card) {
            card.removeAttribute('style'); card.classList.remove('irc-mark');
            Array.prototype.forEach.call(card.querySelectorAll('[data-c]'), function (x) {
              x.removeAttribute('style'); x.classList.remove('irc-mark');
              (x.closest('dl > div') || x).classList.toggle('is-off', x.tagName !== 'H3' && cols.length > 0 && cols.indexOf(x.dataset.c) < 0);
            });
            var row = false, seen = {};
            hl.forEach(function (c) {                     // the first matching rule wins, as in the table
              var x = card.querySelector('[data-c="' + c.col + '"]');
              if (!x || !match(c, x.hasAttribute('data-v') ? x.getAttribute('data-v') : x.textContent)) { return; }
              if (!row && (c.rb || c.rf)) { row = true; paintNode(card, c.rb, c.rf, true); }
              if (!seen[c.col] && (c.cb || c.cf)) { seen[c.col] = true; paintNode(x, c.cb, c.cf, false); }
            });
          });
        },
        error: function () { /* the cards stay readable without colours */ } });
    }
    $(el).on('apexafterrefresh', paint);
    $(function () { w.setTimeout(paint, 300); });
    return { refresh: paint };
  }

  irCards.match = match; irCards.ink = ink; irCards.contrast = contrast; irCards.rgb = rgb;
  w.irCards = irCards;
  if (typeof module !== 'undefined' && module.exports) { module.exports = irCards; }
})(typeof window !== 'undefined' ? window : globalThis);
