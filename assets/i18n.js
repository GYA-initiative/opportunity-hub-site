/* Opportunity Hub — language switcher + live translation of the interface.
   Arabic is the source language and the default. Each extra language ships as
   assets/lang/<code>.js which defines window.OH_T_<code> = { "Arabic source": "translation" }.
   Only the interface is translated. Opportunity records (names, providers,
   deadlines, links) always keep the text of the official source. */
(function () {
  'use strict';
  var LS = 'oh_lang';

  // c = code, n = native name (shown in its own script), d = direction, r = translation ready
  var LANGS = [
    { c: 'ar', n: 'العربية', d: 'rtl', r: 1 },
    { c: 'en', n: 'English', d: 'ltr', r: 1 },
    { c: 'zh', n: '简体中文', d: 'ltr' },
    { c: 'hi', n: 'हिन्दी', d: 'ltr' },
    { c: 'es', n: 'Español', d: 'ltr', r: 1 },
    { c: 'fr', n: 'Français', d: 'ltr', r: 1 },
    { c: 'bn', n: 'বাংলা', d: 'ltr' },
    { c: 'pt', n: 'Português', d: 'ltr' },
    { c: 'id', n: 'Bahasa Indonesia', d: 'ltr' },
    { c: 'ur', n: 'اردو', d: 'rtl' },
    { c: 'de', n: 'Deutsch', d: 'ltr', r: 1 },
    { c: 'ja', n: '日本語', d: 'ltr' },
    { c: 'he', n: 'עברית', d: 'rtl' },
    { c: 'fa', n: 'فارسی', d: 'rtl' },
    { c: 'it', n: 'Italiano', d: 'ltr' }
  ];
  var LOCALE = { ar: 'ar-EG', en: 'en-GB', zh: 'zh-CN', hi: 'hi-IN', es: 'es-ES', fr: 'fr-FR', bn: 'bn-BD', pt: 'pt-PT', id: 'id-ID', ur: 'ur-PK', de: 'de-DE', ja: 'ja-JP', he: 'he-IL', fa: 'fa-IR', it: 'it-IT' };

  function byCode(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].c === c) return LANGS[i]; return null; }
  function stored() { try { var v = localStorage.getItem(LS); if (v && byCode(v) && byCode(v).r) return v; } catch (e) {} return 'ar'; }

  var lang = stored();
  var meta = byCode(lang);
  window.OH_LANG = lang;
  window.OH_DIR = meta.d;
  window.OH_LOCALE = LOCALE[lang] || 'ar-EG';

  // merged dictionary for the active language
  var DICT = (lang === 'ar') ? null : (window['OH_T_' + lang] || null);

  // templates with numbers
  var TPL = {
    due_days: { ar: function (v) { return 'باقي ' + v.n + ' يوم'; }, en: function (v) { return v.n + (v.n === 1 ? ' day left' : ' days left'); } },
    showing: { ar: function (v) { return 'بنعرض ' + v.a + ' من ' + v.b + ' فرصة'; }, en: function (v) { return 'Showing ' + v.a + ' of ' + v.b + ' opportunities'; } }
  };
  window.OH_T = function (key, vars) {
    var row = TPL[key];
    if (!row) return key;
    var f = row[lang] || row.ar;
    return f(vars || {});
  };

  var origText = new WeakMap();
  var origAttr = new WeakMap();
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, SVG: 1 };
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  function tr(s) { if (!DICT) return null; var k = String(s).replace(/[\u2066-\u2069]/g, ''); var v = DICT[k]; return (typeof v === 'string' && v) ? v : null; }

  function nodeOk(node) {
    var p = node.parentNode;
    if (!p) return false;
    if (SKIP[p.nodeName]) return false;
    if (p.closest && p.closest('[data-no-i18n]')) return false;
    return true;
  }

  function doText(node) {
    var raw = node.nodeValue;
    if (!raw) return;
    var core = raw.trim();
    if (!core) return;
    var orig = origText.has(node) ? origText.get(node) : raw;
    var t = tr(orig.trim());
    if (t === null) return;
    if (!origText.has(node)) origText.set(node, raw);
    var out = orig.replace(orig.trim(), t);
    if (node.nodeValue !== out) node.nodeValue = out;
  }

  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      var map = origAttr.get(el);
      if (!map) { map = {}; origAttr.set(el, map); }
      var cur = el.getAttribute(a);
      var t = tr((map[a] || cur || '').trim());
      if (t !== null) {
        if (!map[a]) map[a] = cur;
        if (cur !== t) el.setAttribute(a, t);
      } else if (map[a]) {
        el.setAttribute(a, map[a]);
      }
    }
  }

  var busy = false;
  function pass(root) {
    if (!DICT || busy) return;
    busy = true;
    try {
      var scope = root || document.body;
      var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false);
      var n;
      while ((n = w.nextNode())) { if (nodeOk(n)) doText(n); }
      var els = scope.querySelectorAll ? scope.querySelectorAll('[placeholder],[aria-label],[title],[alt]') : [];
      for (var i = 0; i < els.length; i++) doAttrs(els[i]);
    } finally { busy = false; }
  }
  window.OH_TRANSLATE = function () { pass(document.body); };

  // ---------- switcher ----------
  function buildSwitcher(slot) {
    var wrap = document.createElement('div');
    wrap.className = 'lang' + (slot.hasAttribute('data-lang-inline') ? ' lang-inline' : '');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'اللغة');
    btn.innerHTML = '<svg class="lg-globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'
      + '<span class="lang-cur">' + meta.n + '</span>'
      + '<svg class="lg-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

    var menu = document.createElement('div');
    menu.className = 'lang-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', 'اللغة');
    var html = '';
    for (var i = 0; i < LANGS.length; i++) {
      var L = LANGS[i];
      var on = L.c === lang;
      html += '<button type="button" class="lang-item' + (on ? ' on' : '') + (L.r ? '' : ' soon') + '" role="option" data-c="' + L.c + '"'
        + ' aria-selected="' + (on ? 'true' : 'false') + '"' + (L.r ? '' : ' disabled aria-disabled="true"') + '>'
        + '<span class="lang-name" dir="' + L.d + '">' + L.n + '</span>'
        + (on ? '<svg class="lang-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>'
             : (L.r ? '<span class="lang-gap"></span>' : '<em class="lang-soon">قريبًا</em>'))
        + '</button>';
    }
    menu.innerHTML = html;
    wrap.appendChild(btn);
    wrap.appendChild(menu);
    slot.appendChild(wrap);

    function close() { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    function open() { wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (wrap.classList.contains('open')) close(); else open();
    });
    menu.addEventListener('click', function (e) {
      var it = e.target.closest('.lang-item');
      if (!it || it.disabled) return;
      e.stopPropagation();
      var c = it.getAttribute('data-c');
      try { localStorage.setItem(LS, c); } catch (err) {}
      if (c === lang) { close(); return; }
      location.reload();
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('open')) { close(); btn.focus(); }
    });
  }

  function mount() {
    var slots = document.querySelectorAll('[data-lang-slot]');
    for (var i = 0; i < slots.length; i++) buildSwitcher(slots[i]);
  }

  function init() {
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.d;
    mount();
    if (DICT) { var tt = tr((document.title || '').trim()); if (tt) document.title = tt; }
    pass(document.body);
    if (DICT && window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        if (busy) return;
        clearTimeout(t);
        t = setTimeout(function () { pass(document.body); }, 60);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
