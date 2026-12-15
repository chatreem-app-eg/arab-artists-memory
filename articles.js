'use strict';
/* ===== قسم المقالات والقصص ===== */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return new Intl.NumberFormat('ar-EG').format(n); };
  function normalize(s) {
    return String(s || '').normalize('NFKD')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; })
      .toLowerCase().trim();
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ---------- تم نشره (محفوظ على الجهاز) ---------- */
  var PUB_KEY = 'artPublished.v1';
  var pub = {};
  try { pub = JSON.parse(localStorage.getItem(PUB_KEY) || '{}') || {}; } catch (e) { pub = {}; }
  var releaseScript = document.querySelector('script[src*="data/artists.js"]');
  var releaseMatch = releaseScript && releaseScript.getAttribute('src').match(/[?&]v=([^&]+)/);
  var VER = /^https?:$/.test(location.protocol) && releaseMatch ? releaseMatch[1] : '';
  function pkey(a) { return a.h + '¦' + (a.u || ''); }
  function isPub(a) { return pub[pkey(a)] === 1 || pub[a.h] === 1; }
  function savePub() { try { localStorage.setItem(PUB_KEY, JSON.stringify(pub)); } catch (e) { toast('تعذر حفظ العلامة على الجهاز'); } }
  var CPY_KEY = 'artCopied.v1';
  var cpy = {};
  try { cpy = JSON.parse(localStorage.getItem(CPY_KEY) || '{}') || {}; } catch (e) { cpy = {}; }
  function isCpy(a) { return cpy[a.h] === 1; }
  function saveCpy() { try { localStorage.setItem(CPY_KEY, JSON.stringify(cpy)); } catch (e) {} }
  function isDone(a) { return isPub(a); }
  function mainItems() { return state.items.filter(function (a) { return !isDone(a); }); }
  function pubCount() { return mainItems().filter(isPub).length; }

  var state = { view: 'main', pubf: 'all', loaded: false, loading: false, items: [], outlet: '', q: '', sort: 'pdf', limit: 8, filtered: [] };
  var collator = new Intl.Collator('ar');

  /* ---------- data ---------- */
  function prepare(list) {
    list.forEach(function (a, i) {
      a.i = i;
      a.key = normalize([a.h, a.o, a.d, a.n, a.a, a.k, a.b].join(' '));
      var years = String(a.d || '').match(/[12][0-9]{3}/g);
      a.year = years ? Number(years[years.length - 1]) : 0;
    });
    return list;
  }
  function loadData(done) {
    if (state.loaded) { done(); return; }
    if (state.loading) return;
    state.loading = true;
    var lg = $('artLoading');
    if (lg) { lg.classList.remove('art-error'); lg.textContent = 'جارٍ تحميل المقالات… أول تحميل بياخد لحظة على النت البطيء'; }
    var s = document.createElement('script');
    s.src = 'data/articles.js' + (VER ? '?v=' + VER : '');
    s.async = true;
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true; state.loading = false;
      fail('التحميل بياخد وقت أطول من المعتاد. اتأكد من الاتصال وجرّب تاني.');
    }, 25000);
    function fail(msg) {
      var l = $('artLoading');
      if (!l) return;
      l.classList.add('art-error');
      l.textContent = msg + ' ';
      var r = document.createElement('button');
      r.type = 'button'; r.className = 'load-more'; r.textContent = 'جرّب تاني';
      r.onclick = function () { l.classList.remove('art-error'); l.textContent = 'جارٍ تحميل المقالات…'; state.loading = false; loadData(apply); };
      l.appendChild(r);
    }
    function complete() {
      if (settled) return;
      settled = true; clearTimeout(timer);
      state.loading = false;
      try {
        state.items = prepare(window.D_ARTICLES || []);
        state.loaded = true;
        buildChips();
        buildPubFilter();
        var t = $('tabArticlesCount'); if (t) t.textContent = fmt(state.items.length);
        done();
      } catch (e) {
        state.loaded = false;
        fail('حصلت مشكلة في ترتيب المقالات على الجهاز ده. جرّب تاني.');
      }
    };
    s.onload = function () { var pending=window.D_ARTICLES_READY; if(pending){pending.then(complete,s.onerror);}else{complete();} };
    s.onerror = function () {
      if (settled) return;
      settled = true; clearTimeout(timer);
      state.loading = false;
      fail('مش قادر أحمل المقالات دلوقتي. اتأكد من الاتصال وجرّب تاني.');
    };
    document.head.appendChild(s);
  }

  /* ---------- chips ---------- */
  function buildChips() {
    var box = $('artOutlets');
    if (!box || box.dataset.built) return;
    box.dataset.built = '1';
    var counts = new Map();
    state.items.forEach(function (a) { counts.set(a.o, (counts.get(a.o) || 0) + 1); });
    var all = el('button', 'chip', 'كل الوسائل (' + fmt(state.items.length) + ')');
    all.type = 'button'; all.dataset.outlet = ''; all.setAttribute('aria-pressed', 'true');
    all.onclick = function () { setOutlet('', all); };
    box.appendChild(all);
    Array.from(counts.entries()).sort(function (x, y) { return y[1] - x[1] || collator.compare(x[0], y[0]); })
      .forEach(function (pair) {
        var b = el('button', 'chip', pair[0] + ' (' + fmt(pair[1]) + ')');
        b.type = 'button'; b.dataset.outlet = pair[0]; b.setAttribute('aria-pressed', 'false');
        b.onclick = function () { setOutlet(pair[0], b); };
        box.appendChild(b);
      });
    var st = $('artStatTotal'); if (st) st.textContent = fmt(state.items.length);
    var so = $('artStatOutlets'); if (so) so.textContent = fmt(counts.size);
    var chips = Array.from(box.querySelectorAll('[data-outlet]'));
    if (chips.length > 8) {
      box.classList.add('is-collapsed');
      var toggle = el('button', 'chip chip-more', 'كل الوسائل (' + fmt(chips.length) + ') ↓');
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.onclick = function () {
        var open = box.classList.toggle('is-collapsed') === false;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'عرض أقل ↑' : 'كل الوسائل (' + fmt(chips.length) + ') ↓';
      };
      box.appendChild(toggle);
    }
  }
  function updatePubChips() {
    var n = pubCount(), tot = mainItems().length, dn = state.items.length - tot;
    var vmap = { main: 'القائمة الرئيسية (' + fmt(tot) + ')', done: 'تم نشرها ونسخها (' + fmt(dn) + ')' };
    document.querySelectorAll('#artViewf [data-view]').forEach(function (b) {
      b.textContent = vmap[b.dataset.view];
      b.setAttribute('aria-pressed', String(b.dataset.view === state.view));
    });
    var pf = $('artPubf'); if (pf && pf.parentNode) pf.parentNode.hidden = true;
    var map = { all: 'الكل (' + fmt(tot) + ')', pub: 'تم نشره (' + fmt(n) + ')', unpub: 'لم يُنشر بعد (' + fmt(tot - n) + ')' };
    document.querySelectorAll('#artPubf [data-pubf]').forEach(function (b) {
      b.textContent = map[b.dataset.pubf];
      b.setAttribute('aria-pressed', String(b.dataset.pubf === state.pubf));
    });
  }
  function buildPubFilter() {
    if ($('artPubf')) return;
    var vrow = el('div', 'chip-row');
    vrow.appendChild(el('span', 'chip-label', 'القائمة'));
    var vbox = el('div', 'country-chips'); vbox.id = 'artViewf'; vbox.setAttribute('role', 'group'); vbox.setAttribute('aria-label', 'اختيار القائمة');
    ['main', 'done'].forEach(function (k) {
      var b = el('button', 'chip', ''); b.type = 'button'; b.dataset.view = k;
      b.onclick = function () { state.view = k; if (k === 'done') state.pubf = 'all'; updatePubChips(); apply(); };
      vbox.appendChild(b);
    });
    vrow.appendChild(vbox);
    var row = el('div', 'chip-row');
    row.appendChild(el('span', 'chip-label', 'حالة النشر'));
    var box = el('div', 'country-chips'); box.id = 'artPubf'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'تصفية بحالة النشر');
    ['all', 'pub', 'unpub'].forEach(function (k) {
      var b = el('button', 'chip', ''); b.type = 'button'; b.dataset.pubf = k;
      b.onclick = function () { state.pubf = k; updatePubChips(); apply(); };
      box.appendChild(b);
    });
    row.appendChild(box);
    var host = $('artOutlets') && $('artOutlets').parentNode && $('artOutlets').parentNode.parentNode;
    if (host) { host.appendChild(vrow); host.appendChild(row); }
    updatePubChips();
  }
  function setOutlet(v, btn) {
    state.outlet = v;
    document.querySelectorAll('#artOutlets [data-outlet]').forEach(function (x) {
      x.setAttribute('aria-pressed', String(x === btn));
    });
    apply();
  }

  /* ---------- render ---------- */
  function apply() {
    state.limit = 8;
    var words = normalize($('artSearch').value).split(/\s+/).filter(Boolean);
    state.filtered = state.items.filter(function (a) {
      if (state.outlet && a.o !== state.outlet) return false;
      if ((state.view === 'done') !== isDone(a)) return false;
      if (state.view === 'main' && state.pubf === 'pub' && !isPub(a)) return false;
      if (state.view === 'main' && state.pubf === 'unpub' && isPub(a)) return false;
      return words.every(function (w) { return a.key.indexOf(w) !== -1; });
    });
    if (state.sort === 'outlet') {
      state.filtered.sort(function (x, y) { return collator.compare(x.o, y.o) || x.i - y.i; });
    } else if (state.sort === 'new') {
      state.filtered.sort(function (x, y) { return (y.year || 0) - (x.year || 0) || x.i - y.i; });
    } else {
      state.filtered.sort(function (x, y) { return x.i - y.i; });
    }
    draw();
  }
  function entryText(a) {
    var meta = [a.o, a.d || a.n, a.a ? 'بقلم ' + a.a : ''].filter(Boolean).join(' · ');
    return a.h + '\n' + meta + '\n\n' + (a.k ? a.k + '\n\n' : '') + a.b + '\n\n' + a.u;
  }
  function card(a) {
    var node = el('article', 'artcard');
    node.appendChild(el('h3', '', a.h));
    var meta = el('p', 'art-meta');
    meta.appendChild(el('span', 'art-outlet', a.o));
    var dt = a.d || a.n;
    if (dt) meta.appendChild(el('span', 'art-date', dt));
    if (a.a) meta.appendChild(el('span', 'art-author', 'بقلم ' + a.a));
    node.appendChild(meta);
    if (a.k) node.appendChild(el('p', 'art-hook', a.k));
    node.appendChild(el('p', 'art-body', a.b));
    var acts = el('div', 'art-actions');
    var src = el('a', 'art-src');
    src.href = a.u; src.target = '_blank'; src.rel = 'noopener noreferrer';
    src.appendChild(el('span', '', 'قراءة الأصل على ' + a.o));
    src.appendChild(el('span', '', '↗'));
    src.setAttribute('aria-label', 'قراءة المادة الأصلية على ' + a.o + '، يفتح في نافذة جديدة');
    var btn = el('button', 'copybtn');
    btn.type = 'button';
    btn.appendChild(el('span', 'copybtn-ico', '⧉'));
    btn.appendChild(el('span', 'copybtn-txt', 'نسخ المقال'));
    btn.setAttribute('aria-label', 'نسخ نص المقال: ' + a.h);
    btn.onclick = function () { doCopy(a, btn); };
    var pb = el('button', 'pubbtn');
    pb.type = 'button';
    var paint = function () {
      var on = isPub(a);
      pb.classList.toggle('is-on', on);
      node.classList.toggle('is-published', on);
      pb.textContent = state.view === 'done' ? 'إعادة للقائمة الرئيسية ↩' : (on ? 'تم نشره ✓' : 'تحديد كمنشور');
      pb.setAttribute('aria-pressed', String(on));
      pb.setAttribute('aria-label', (on ? 'إلغاء علامة تم النشر: ' : 'تحديد كمنشور: ') + a.h);
    };
    pb.onclick = function () {
      var was = isDone(a);
      if (isPub(a)) { delete pub[a.h]; delete pub[pkey(a)]; } else pub[pkey(a)] = 1;
      savePub();
      paint();
      updatePubChips();
      if (was) toast('رجعت للقائمة الرئيسية'); else if (isDone(a)) toast('تم النشر، والمقال انتقل إلى «تم نشرها ونسخها»');
      if (was || isDone(a) || state.pubf !== 'all') { var keep = state.limit; apply(); state.limit = keep; draw(); }
    };
    paint();
    acts.appendChild(src);
    acts.appendChild(btn);
    acts.appendChild(pb);
    node.appendChild(acts);
    return node;
  }
  function draw() {
    var list = $('artList');
    var frag = document.createDocumentFragment();
    if (!state.filtered.length) {
      var empty = el('div', 'empty');
      empty.appendChild(el('h3', '', 'مفيش مقالات مطابقة'));
      empty.appendChild(el('p', '', 'جرّب كلمة أقصر، أو اختار وسيلة تانية من الفلاتر.'));
      var b = el('button', 'load-more', 'إعادة ضبط البحث');
      b.type = 'button';
      b.onclick = function () {
        $('artSearch').value = ''; state.pubf = 'all'; state.view = 'main'; updatePubChips();
        var first = document.querySelector('#artOutlets [data-outlet]');
        setOutlet('', first);
      };
      empty.appendChild(b);
      frag.appendChild(empty);
    } else {
      state.filtered.slice(0, state.limit).forEach(function (a) { frag.appendChild(card(a)); });
    }
    list.replaceChildren(frag);
    var status = $('artStatus');
    if (status) {
      status.textContent = state.filtered.length
        ? (state.view === 'done' ? 'تم نشرها ونسخها: ' : '') + fmt(state.filtered.length) + ' مادة' + (state.outlet ? ' من ' + state.outlet : '') + ' من أصل ' + fmt(state.items.length)
        : 'مفيش نتائج';
    }
    var shown = $('artShown');
    if (shown) shown.textContent = state.filtered.length
      ? 'تُعرض ' + fmt(Math.min(state.limit, state.filtered.length)) + ' من ' + fmt(state.filtered.length) + ' مادة'
      : '';
    var more = $('artMore');
    if (more) more.hidden = state.limit >= state.filtered.length;
    var sh = $('artStatShown'); if (sh) sh.textContent = fmt(Math.min(state.limit, state.filtered.length));
    var clr = $('artClear'); if (clr) clr.hidden = !$('artSearch').value;
  }

  /* ---------- copy ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('copyToast');
    if (!t) {
      t = el('div', 'copy-toast'); t.id = 'copyToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function doCopy(a, btn) {
    var text = entryText(a);
    var done = function (ok) {
      var txt = btn.querySelector('.copybtn-txt');
      if (ok) {
        btn.classList.add('copied');
        if (txt) txt.textContent = 'تم النسخ ✓';
        toast('تم النسخ');
        setTimeout(function () {
          btn.classList.remove('copied');
          if (txt) txt.textContent = 'نسخ المقال';
        }, 1800);
      } else {
        toast('النسخ مش متاح، جرّب تحدد النص بإيدك');
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  /* ---------- تحديث تلقائي: لو في نسخة أحدث من الموقع نعيد التحميل مرة واحدة ---------- */
  function checkVersion() {
    try {
      fetch('version.json?c=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.v || j.v === VER) return;
        var k = 'verReload.' + j.v;
        if (sessionStorage.getItem(k)) return;
        sessionStorage.setItem(k, '1');
        location.replace(location.pathname + '?v=' + j.v + location.hash);
      }).catch(function () {});
    } catch (e) {}
  }
  checkVersion();

  /* ---------- views ---------- */
  function show(view, push) {
    var art = view === 'articles';
    $('articlesView').hidden = !art;
    $('peopleView').hidden = art;
    $('tabArticles').setAttribute('aria-pressed', String(art));
    $('tabPeople').setAttribute('aria-pressed', String(!art));
    if (push !== false) {
      try { history.replaceState(null, '', art ? '#articles' : location.pathname + location.search); } catch (e) {}
    }
    if (art) loadData(apply);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('tabPeople').onclick = function () { show('people'); };
  $('tabArticles').onclick = function () { show('articles'); };
  window.ArtView = {
    show: function () { show('articles'); },
    load: function () { loadData(apply); },
    loaded: function () { return !!state.loaded; }
  };

  var t;
  $('artSearch').addEventListener('input', function () { clearTimeout(t); t = setTimeout(apply, 120); });
  $('artClear').onclick = function () { $('artSearch').value = ''; apply(); $('artSearch').focus(); };
  $('artSort').addEventListener('change', function () { state.sort = $('artSort').value; apply(); });
  $('artMore').onclick = function () { state.limit += 8; draw(); };

  if (location.hash === '#articles') show('articles', false);
  else setTimeout(function () { if (!state.loaded && !state.loading) loadData(function () {}); }, 2200);
})();
