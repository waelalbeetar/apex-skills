/* ir-auto-view.js v2
   Picks the first view of an interactive report (IR) or interactive grid (IG) by screen width.
   The user's own choice wins for the rest of the browser session.
   irAutoView('orders');                               // IR, Detail view at 768px or less
   irAutoView('orders_grid', { view: 'icon' });        // IG, Icon view on phones
   irAutoView('orders', { max: 800, key: 'orders' });  // other width, shared choice between regions */
(function (w) {
  'use strict';
  w.irAutoView = function (id, o) {
    o = o || {};
    var $ = w.apex.jQuery, view = o.view || 'detail', max = o.max || 768,
        key = 'irview.' + w.apex.env.APP_ID + '.' + w.apex.env.APP_PAGE_ID + '.' + (o.key || id), auto = false, done = false;
    function saved() { try { return w.sessionStorage.getItem(key); } catch (e) { return null; } }
    function save(v) { try { w.sessionStorage.setItem(key, v); } catch (e) { /* storage blocked: automatic choice stays */ } }
    function apply() {
      if (done) { return; }
      var r = w.apex.region(id); if (!r) { return; }
      if (saved() || !w.matchMedia('(max-width:' + max + 'px)').matches) { done = true; return; }
      if (r.type === 'InteractiveGrid') {
        var a = r.call('getActions'), ch = (a.lookup('change-view') || {}).choices || [];
        if (!ch.some(function (c) { return c.value === view; })) { return; }
        done = true;
        if (a.get('change-view') !== view) { auto = true; a.set('change-view', view); auto = false; }
      } else {
        // APEX marks the view buttons with data-view, or with the ID <static id>_<view>_view, depending on the version
        var t = $('#' + id).find('[data-view]').filter(function () { return String($(this).attr('data-view')).toLowerCase() === view; }).first();
        if (!t.length) { t = $('#' + id + '_' + view + '_view'); }
        if (!t.length) { return; }
        done = true;
        if (!t.hasClass('is-active') && String(r.getViewName ? r.getViewName() : '').toLowerCase() !== view) { auto = true; t.trigger('click'); auto = false; }
      }
    }
    $(function () {
      var el = $('#' + id);
      // remember the user's own choice and never override it
      el.on('click', '[data-view],[id$="_view"]', function () {
        if (auto) { return; }
        var v = $(this).attr('data-view') || (String(this.id).match(/_(report|icon|detail|chart|group_by|pivot)_view$/) || [])[1];
        if (v) { done = true; save(String(v).toLowerCase()); }
      });
      el.on('interactivegridviewchange', function (e, d) { if (!auto && done) { save(d.view); } });
      el.on('apexafterrefresh', apply);
    });
    $(w).on('theme42ready', apply);
    $(function () { w.setTimeout(apply, 0); });
  };
})(window);
