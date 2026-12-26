'use strict';
/* ===== قسم إيرادات الأفلام ===== */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var nf = new Intl.NumberFormat('ar-EG');
  function norm(s) {
    return String(s || '').normalize('NFKD')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; })
      .toLowerCase().trim();
  }
  var D = null;
  var SRC = {};
  var inited = false, loading = false;
  function online() { var p = location.protocol; return p === 'http:' || p === 'https:'; }
  function assetVer() { if (!online()) return ''; var s = document.querySelector('script[src*="data/artists.js"]'); var m = s && s.getAttribute('src').match(/[?&]v=([^&]+)/); return m ? m[1] : ''; }
  function ensureFilms(done) {
    if (window.D_FILMS) { init(); done(); return; }
    if (loading) return;
    loading = true;
    var l = document.querySelector('#flmList .art-loading');
    if (l) { l.classList.remove('art-error'); l.textContent = 'جارٍ تحميل الأرقام… أول تحميل بياخد لحظة على النت البطيء'; }
    var s = document.createElement('script');
    var av = assetVer(); s.src = 'data/films.js' + (av ? '?v=' + av : '');
    s.async = true;
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true; loading = false;
      fail('التحميل بياخد وقت أطول من المعتاد. اتأكد من الاتصال وجرّب تاني.');
    }, 25000);
    function fail(msg) {
      var el = document.querySelector('#flmList .art-loading');
      if (!el) return;
      el.classList.add('art-error');
      el.textContent = msg + ' ';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'load-more'; b.textContent = 'جرّب تاني';
      b.onclick = function () { el.classList.remove('art-error'); el.textContent = 'جارٍ تحميل الأرقام…'; loading = false; ensureFilms(function () {}); };
      el.appendChild(b);
    }
    function complete() {
      if (settled) return;
      if (!window.D_FILMS) { s.onerror(); return; }
      settled = true; clearTimeout(timer); loading = false;
      try { init(); done(); } catch (e) { fail('حصلت مشكلة في ترتيب الأرقام على الجهاز ده. جرّب تاني.'); }
    };
    s.onload = function () { if (window.D_FILMS_READY) { window.D_FILMS_READY.then(complete, s.onerror); } else { complete(); } };
    s.onerror = function () {
      if (settled) return;
      settled = true; clearTimeout(timer); loading = false;
      fail('مش قادر أحمل الأرقام دلوقتي. اتأكد من الاتصال وجرّب تاني.');
    };
    document.head.appendChild(s);
  }
  function init() {
    if (inited) return;
    D = window.D_FILMS || { films: [], src: {} };
    SRC = D.src || {};
    prep(); stats(); chips(); render();
    inited = true;
  }
  var KIND = { ticket: 'شباك التذاكر', est: 'تقدير', adj: 'معادل تضخم (٢٠١٩)', press: 'إيراد منشور' };
  var state = { q: '', dec: '', star: '', tier: '', sort: 'rev-desc', shown: 0 };
  var TIER = 1000000;
  var PAGE = 40;
  var items = [];

  function mainRev(f) {
    var m = null;
    f.r.forEach(function (r) { if (r[4] !== 'adj' && (!m || r[0] > m[0])) m = r; });
    return m;
  }
  function prep() {
    items = D.films.map(function (f) {
      var m = mainRev(f);
      return { f: f, rev: m ? m[0] : 0, y: f.y, n: norm(f.t + ' ' + (f.e || '') + ' ' + (f.c || []).join(' ') + ' ' + f.y) };
    });
  }
  function fmt(n) { return nf.format(n); }

  function revLine(f) {
    var rows = f.r.filter(function (r) { return r[4] !== 'adj'; });
    var adj = f.r.filter(function (r) { return r[4] === 'adj'; });
    var out = [];
    var seen = {};
    rows.forEach(function (r) {
      var k = r[0];
      if (seen[k]) { seen[k].push(r); return; }
      seen[k] = [r]; out.push(seen[k]);
    });
    var html = '';
    var vals = out.map(function (g) { return g[0][0]; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (out.length === 1 || lo === hi) {
      var g0 = out[0];
      html = '<span class="flmrev">' + (f.approx || '') + fmt(g0[0][0]) + ' جنيه</span>';
      html += '<span class="flmbadge">' + (KIND[g0[0][4]] || '') + ' · ' + (SRC[g0[0][2]] ? SRC[g0[0][2]][0].split(':')[0] : g0[0][2]) + '</span>';
    } else {
      html = '<span class="flmrev">من ' + fmt(lo) + ' إلى ' + fmt(hi) + ' جنيه</span><span class="flmbadge">' + (f.rl || 'رقمان من نطاقين مختلفين') + '</span>';
    }
    if (out.length === 1 && lo === hi && !adj.length) {
      var r0 = out[0][0], s0 = SRC[r0[2]] || [r0[2], ''];
      return '<div><span class="flmrev">' + (f.approx || '') + fmt(r0[0]) + ' جنيه</span><span class="flmbadge">' + (KIND[r0[4]] || '') + ' · ' + s0[0] + ' · رقم سنة ' + r0[3] + '</span></div>';
    }
    var parts = [];
    out.forEach(function (g) {
      g.forEach(function (r) {
        var s = SRC[r[2]] || [r[2], ''];
        parts.push('<span class="flmalt">' + fmt(r[0]) + ' جنيه · ' + (KIND[r[4]] || '') + ' · ' + s[0] + ' · رقم سنة ' + r[3] + '</span>');
      });
    });
    adj.forEach(function (r) {
      var s = SRC[r[2]] || [r[2], ''];
      parts.push('<span class="flmalt">' + fmt(r[0]) + ' جنيه · معادل تضخم ٢٠١٩ · ' + s[0] + '</span>');
    });
    return html + '<div>' + parts.join('') + '</div>';
  }

  function card(it, rank) {
    var f = it.f;
    var h = '<article class="flmcard"><h3>' + (rank ? '<span class="flmrank">' + rank + '</span> ' : '') + f.t + (f.e ? ' <small style="color:#777;font-weight:400">(' + f.e + ')</small>' : '') + '</h3>';
    h += '<div class="flmmeta"><span>' + f.y + '</span>' + (it.rev < TIER ? '<span class="flmtier">أقل من مليون جنيه</span>' : '') + (f.d && f.d.length ? '<span>إخراج: ' + f.d.join('، ') + '</span>' : '') + (f.wk ? '<span>' + nf.format(f.wk) + ' أسبوع في دور العرض</span>' : '') + (f.cn ? '<span>' + f.cn + '</span>' : '') + (f.tk ? '<span>' + nf.format(f.tk) + ' تذكرة</span>' : '') + '</div>';
    h += revLine(f);
    if (f.c && f.c.length) h += '<p class="flmcast">بطولة: ' + f.c.join('، ') + '</p>';
    if (f.n) h += '<div class="flmnote">' + f.n + '</div>';
    var links = (f.s || []).map(function (k) {
      var s = SRC[k]; return s ? '<a href="' + s[1] + '" target="_blank" rel="noopener">' + s[0] + '</a>' : '';
    }).filter(Boolean);
    if (links.length) h += '<p class="flmsrc">المصادر: ' + links.join(' · ') + '</p>';
    return h + '</article>';
  }

  function filtered() {
    var q = norm(state.q);
    return items.filter(function (it) {
      if (q && it.n.indexOf(q) === -1) return false;
      if (state.dec) {
        var d = parseInt(state.dec, 10);
        if (Math.floor(it.y / 10) * 10 !== d) return false;
      }
      if (state.star && (it.f.c || []).indexOf(state.star) === -1) return false;
      if (state.tier === 'big' && it.rev < TIER) return false;
      if (state.tier === 'small' && it.rev >= TIER) return false;
      return true;
    }).sort(function (a, b) {
      switch (state.sort) {
        case 'rev-asc': return a.rev - b.rev;
        case 'year-desc': return b.y - a.y || b.rev - a.rev;
        case 'year-asc': return a.y - b.y || b.rev - a.rev;
        case 'name': return a.f.t.localeCompare(b.f.t, 'ar');
        default: return b.rev - a.rev;
      }
    });
  }

  function render() {
    var list = filtered();
    var box = $('flmList');
    var slice = list.slice(0, state.shown || PAGE);
    box.innerHTML = slice.map(function (it, i) {
      return card(it, (state.sort === 'rev-desc' && it.rev >= TIER) ? i + 1 : 0);
    }).join('') || '<p class="art-loading">مفيش نتائج مطابقة.</p>';
    $('flmStatus').textContent = list.length + ' فيلم';
    var tt = $('flmListTitle'); if (tt) tt.textContent = state.q ? 'نتائج البحث' : 'كل الأفلام';
    $('flmShown').textContent = 'معروض ' + slice.length + ' من ' + list.length;
    $('flmMore').hidden = slice.length >= list.length;
  }

  function chips() {
    var decs = {};
    var stars = {};
    items.forEach(function (it) {
      decs[Math.floor(it.y / 10) * 10] = (decs[Math.floor(it.y / 10) * 10] || 0) + 1;
      (it.f.c || []).forEach(function (c) { stars[c] = (stars[c] || 0) + 1; });
    });
    var dh = '<button type="button" class="chip" data-dec="" aria-pressed="true">الكل</button>';
    Object.keys(decs).sort().forEach(function (d) {
      dh += '<button type="button" class="chip" data-dec="' + d + '" aria-pressed="false">' + nf.format(d) + 's <span class="chip-n">' + nf.format(decs[d]) + '</span></button>';
    });
    $('flmDecades').innerHTML = dh;
    var top = Object.keys(stars).filter(function (k) { return stars[k] >= 3; }).sort(function (a, b) { return stars[b] - stars[a]; }).slice(0, 24);
    var sh = '<button type="button" class="chip" data-star="" aria-pressed="true">الكل</button>';
    top.forEach(function (s) {
      sh += '<button type="button" class="chip" data-star="' + s + '" aria-pressed="false">' + s + ' <span class="chip-n">' + nf.format(stars[s]) + '</span></button>';
    });
    $('flmStars').innerHTML = sh;
    var big = items.filter(function (i) { return i.rev >= TIER; }).length;
    $('flmTiers').innerHTML = '<button type="button" class="chip" data-tier="" aria-pressed="true">الكل</button>' +
      '<button type="button" class="chip" data-tier="big" aria-pressed="false">مليون جنيه وأكثر <span class="chip-n">' + nf.format(big) + '</span></button>' +
      '<button type="button" class="chip" data-tier="small" aria-pressed="false">أقل من مليون <span class="chip-n">' + nf.format(items.length - big) + '</span></button>';
    $('flmDecades').onclick = function (e) {
      var b = e.target.closest('button[data-dec]'); if (!b) return;
      state.dec = b.getAttribute('data-dec'); state.shown = 0;
      Array.prototype.forEach.call($('flmDecades').children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      render();
    };
    $('flmTiers').onclick = function (e) {
      var b = e.target.closest('button[data-tier]'); if (!b) return;
      state.tier = b.getAttribute('data-tier'); state.shown = 0;
      Array.prototype.forEach.call($('flmTiers').children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      render();
    };
    $('flmStars').onclick = function (e) {
      var b = e.target.closest('button[data-star]'); if (!b) return;
      state.star = b.getAttribute('data-star'); state.shown = 0;
      Array.prototype.forEach.call($('flmStars').children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      render();
    };
  }

  function stats() {
    $('flmStatTotal').textContent = nf.format(items.length);
    var top = items.reduce(function (a, b) { return b.rev > a.rev ? b : a; }, items[0]);
    $('flmStatTop').textContent = top ? nf.format(top.rev) : '—';
    var ys = items.map(function (i) { return i.y; });
    function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
    $('flmStatYears').textContent = 'من ' + arNum(Math.min.apply(null, ys)) + ' إلى ' + arNum(Math.max.apply(null, ys));
  }

  /* views */
  function show(view) {
    var art = view === 'articles', flm = view === 'films';
    $('articlesView').hidden = !art;
    $('filmsView').hidden = !flm;
    $('peopleView').hidden = art || flm;
    $('tabArticles').setAttribute('aria-pressed', String(art));
    $('tabFilms').setAttribute('aria-pressed', String(flm));
    $('tabPeople').setAttribute('aria-pressed', String(!art && !flm));
    try { history.replaceState(null, '', art ? '#articles' : flm ? '#films' : location.pathname + location.search); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (location.hash === '#films') { show('films'); ensureFilms(function () {}); }
  else setTimeout(function () { if (!inited && !loading) ensureFilms(function () {}); }, 5000);
  $('tabFilms').onclick = function () { show('films'); ensureFilms(function () {}); };
  $('tabPeople').onclick = function () { show('people'); };
  $('tabArticles').onclick = function () {
    show('articles');
    if (window.ArtView) { window.ArtView.load(); }
  };
  var t;
  $('flmSearch').addEventListener('input', function () {
    $('flmClear').hidden = !$('flmSearch').value;
    clearTimeout(t); t = setTimeout(function () { state.q = $('flmSearch').value; state.shown = 0; render(); }, 120);
  });
  $('flmClear').onclick = function () { $('flmSearch').value = ''; state.q = ''; state.shown = 0; $('flmClear').hidden = true; render(); $('flmSearch').focus(); };
  $('flmSort').onchange = function () { state.sort = this.value; state.shown = 0; render(); };
  $('flmMore').onclick = function () { state.shown = (state.shown || PAGE) + PAGE; render(); };
})();
