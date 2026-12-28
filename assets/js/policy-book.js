/* Financial Policy Book (pages/financial-policies.html and pages/policy-*.html): search, match highlighting,
   and the County website embed (?embed=policy-book). */
(function(){
  var root = document.documentElement;
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { return; }
  var EMBED = 'policy-book';
  var embedded = params.get('embed') === EMBED;
  var framed = false;
  try { framed = window.parent !== window; } catch (e) { framed = true; }
  var policyPage = document.querySelector('.pb-page');
  var book = document.getElementById('policy-book');
  var data = window.WCPolicyBookText || [];
  root.classList.add('pb-js');
  if (embedded) root.classList.add('pb-embed');

  /* ------------------------------------------------ links and embedding */

  // Pages of the policy book, as opposed to the rest of the budget site.
  function isBookPage(url){
    return url.origin === location.origin && /\/pages\/(financial-policies|policy-[a-z0-9-]+)\.html$/i.test(url.pathname);
  }

  function withParams(href, extra){
    var url = new URL(href, location.href);
    if (!isBookPage(url)) return href;
    if (embedded) url.searchParams.set('embed', EMBED);
    Object.keys(extra || {}).forEach(function(key){
      if (extra[key]) url.searchParams.set(key, extra[key]); else url.searchParams.delete(key);
    });
    return url.href;
  }

  function post(message){
    if (!framed) return;
    message.type = 'wc-policy-book';
    try { window.parent.postMessage(message, '*'); } catch (e) {}
  }

  // In an auto-height embed the frame never scrolls, so the host page does.
  function reveal(el, block){
    if (!el) return;
    if (embedded && framed) {
      var top = el.getBoundingClientRect().top + window.pageYOffset;
      post({ scrollTo: Math.max(0, Math.round(top - (block === 'center' ? 120 : 16))) });
    }
    el.scrollIntoView({ block: block || 'start' });
  }

  // A popup frame is as tall as its page and never scrolls itself, so a
  // section link scrolls whatever holds the frame instead.
  if (framed) {
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      reveal(target);
    });
  }

  if (embedded) {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function(a){
      var href = a.getAttribute('href');
      if (href.charAt(0) !== '#') a.setAttribute('href', withParams(href));
    });
    var layout = document.getElementById('layout') || document.body;
    var lastHeight = 0;
    var sendHeight = function(){
      var h = Math.ceil(layout.getBoundingClientRect().bottom + window.pageYOffset);
      if (Math.abs(h - lastHeight) > 1) { lastHeight = h; post({ height: h, page: location.pathname.split('/').pop() }); }
    };
    if ('ResizeObserver' in window) new ResizeObserver(sendHeight).observe(layout);
    window.addEventListener('load', sendHeight);
    sendHeight();
    post({ loaded: true, title: document.title, page: location.pathname.split('/').pop() });

    // A page opened from inside the embed starts at its top, even when the
    // County page was scrolled far down. scrollIntoView scrolls the County
    // page too, so this also works with the plain iframe code. The first
    // page shown (referrer is the County page) leaves the County page alone.
    var fromBook = false;
    try { fromBook = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (framed && fromBook && !location.hash && !params.get('q')) {
      var showTop = function(){ (document.getElementById('content') || document.body).scrollIntoView({ block: 'start' }); };
      if (document.readyState === 'complete') showTop(); else window.addEventListener('load', showTop);
    }
  }

  // Inside the budget site's popups, a policy opens in its own info popup
  // (the centered card that shows Budget Process), not as a full page.
  // "All policies" goes back to the Financial Policies tab of Budget Process.
  function infoPopupHost(){
    // The outermost page that can open one: pages inside a popup (Budget
    // Process) carry the same code, but their popup would open inside them.
    var w = window, found = null;
    for (var i = 0; i < 6 && w !== w.parent; i++) {
      try {
        w = w.parent;
        if (w.WCBudgetData && typeof w.WCBudgetData.openInfoPopupPage === 'function') found = w.WCBudgetData;
      } catch (e) { break; }
    }
    return found;
  }
  // A page opened straight from its own link is in the large page popup, and
  // an info popup would land behind it. Returns the page in that popup: this
  // one, or the page (Budget Process) this one is part of.
  function largePopupPage(){
    var w = window;
    for (var i = 0; i < 6 && w !== w.parent; i++) {
      try {
        if (w.frameElement.closest('.wc-home-department-modal')) return w;
      } catch (e) { return null; }
      w = w.parent;
    }
    return null;
  }
  if (!embedded && framed) {
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      var url = new URL(a.href, location.href);
      if (!isBookPage(url) || url.pathname === location.pathname) return;
      var page = largePopupPage();
      if (page === window) return;
      if (page) {
        // Follow the link from that page, so the popup's Back returns to it.
        e.preventDefault();
        e.stopPropagation();
        var link = page.document.createElement('a');
        link.href = url.href;
        page.document.body.appendChild(link);
        link.click();
        link.remove();
        return;
      }
      var host = infoPopupHost();
      if (!host) return;
      e.preventDefault();
      e.stopPropagation();
      url.searchParams.delete('embed');
      if (/\/financial-policies\.html$/i.test(url.pathname)) {
        host.openInfoPopupPage(new URL('budget-process.html#policies', location.href).href, 'Budget Process', 'Financial Overview', null);
      } else {
        host.openInfoPopupPage(url.href, a.getAttribute('data-pb-title') || a.textContent.trim(), 'Financial Policies', null);
      }
    }, true);
  }

  /* ------------------------------------------------ highlighting */

  function clearMarks(scope){
    Array.prototype.forEach.call(scope.querySelectorAll('mark.pb-hit'), function(m){
      var parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }

  function markMatches(scope, q){
    clearMarks(scope);
    if (!q) return [];
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n, marks = [];
    while ((n = walker.nextNode())) { if (n.nodeValue.toLowerCase().indexOf(q) !== -1) nodes.push(n); }
    nodes.forEach(function(node){
      var text = node.nodeValue, lower = text.toLowerCase(), frag = document.createDocumentFragment(), pos = 0, idx;
      while ((idx = lower.indexOf(q, pos)) !== -1) {
        if (idx > pos) frag.appendChild(document.createTextNode(text.slice(pos, idx)));
        var mark = document.createElement('mark');
        mark.className = 'pb-hit';
        mark.textContent = text.slice(idx, idx + q.length);
        frag.appendChild(mark);
        marks.push(mark);
        pos = idx + q.length;
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
    return marks;
  }

  /* ------------------------------------------------ one policy page */

  if (policyPage) {
    // In the budget site's info popup, show the status pill in the popup's
    // own header, beside the close button.
    (function badgeInHeader(){
      if (!root.classList.contains('wc-embedded-info') || !window.frameElement) return;
      var pill = policyPage.querySelector('.pb-policy-status .pb-badge');
      var hostDoc = window.frameElement.ownerDocument;
      var header = null, node = window.frameElement;
      while (node && node !== hostDoc.body && !header) {
        node = node.parentElement;
        if (node) header = node.querySelector('.wc-budget-detail-header');
      }
      var close = header && header.querySelector('.wc-budget-detail-close');
      if (!pill || !close) return;
      Array.prototype.forEach.call(header.querySelectorAll('.pb-header-badge'), function(el){ el.remove(); });
      var draft = pill.classList.contains('pb-badge-draft');
      var tag = hostDoc.createElement('span');
      // wc-budget-detail-header-action: the popup removes it when it shows something else.
      tag.className = 'pb-header-badge wc-budget-detail-header-action';
      tag.textContent = pill.textContent;
      tag.style.cssText = 'display:inline-flex;align-items:center;align-self:center;min-height:26px;margin:0 12px 0 auto;padding:0 12px;border-radius:999px;font:800 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.02em;white-space:nowrap;' +
        (draft ? 'background:#fbf3d9;color:#6f5a12' : 'background:#e5f1ea;color:#003f28');
      close.parentNode.insertBefore(tag, close);
      root.classList.add('pb-badge-in-header');
    })();

    var q = (params.get('q') || '').trim();
    var banner = policyPage.querySelector('.pb-search-banner');
    if (q) {
      var marks = markMatches(policyPage.querySelector('.pb-policy-body'), q.toLowerCase());
      if (banner) {
        banner.textContent = marks.length
          ? marks.length + (marks.length === 1 ? ' match' : ' matches') + ' for “' + q + '” are highlighted. '
          : 'No matches for “' + q + '” in this policy. ';
        var clear = document.createElement('a');
        clear.href = withParams(location.pathname.split('/').pop(), { q: '' });
        clear.textContent = 'Clear highlights';
        banner.appendChild(clear);
        if (marks.length > 1) {
          var next = document.createElement('button');
          next.type = 'button';
          next.className = 'pb-next-hit';
          next.textContent = 'Next match';
          var at = 0;
          next.addEventListener('click', function(){
            at = (at + 1) % marks.length;
            marks.forEach(function(m, i){ m.classList.toggle('is-current', i === at); });
            reveal(marks[at], 'center');
          });
          banner.appendChild(document.createTextNode(' '));
          banner.appendChild(next);
        }
        banner.hidden = false;
      }
      if (marks.length && !location.hash) {
        marks[0].classList.add('is-current');
        window.addEventListener('load', function(){ reveal(marks[0], 'center'); });
      }
    }
    if (location.hash && embedded) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) window.addEventListener('load', function(){ reveal(target); });
    }
    return;
  }

  /* ------------------------------------------------ contents page */

  if (!book) return;

  // Old links pointed at #policy-<id> or #policy-<id>-<section> on this
  // page. Send them to the policy's own page.
  (function redirectOldLinks(){
    var hash = location.hash.slice(1);
    if (!hash || hash === 'policy-book' || hash.indexOf('policy-') !== 0) return;
    var best = null;
    data.forEach(function(p){
      var key = 'policy-' + p.id;
      if ((hash === key || hash.indexOf(key + '-') === 0) && (!best || p.id.length > best.id.length)) best = p;
    });
    if (!best) return;
    var section = hash.slice(('policy-' + best.id).length + 1);
    location.replace(withParams(best.href) + (section ? '#' + section : ''));
  })();

  var cards = Array.prototype.slice.call(book.querySelectorAll('.pb-card'));
  var groups = Array.prototype.slice.call(book.querySelectorAll('.pb-group'));
  var input = document.getElementById('pb-search-input');
  var status = document.getElementById('pb-search-status');
  var textById = {};
  data.forEach(function(p){ textById[p.id] = (p.title + ' ' + p.text).toLowerCase(); });

  function search(){
    var raw = (input.value || '').trim();
    var query = raw.toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var id = card.getAttribute('data-policy');
      var link = card.querySelector('a');
      var hits = card.querySelector('.pb-card-hits');
      var body = textById[id] || '';
      var count = 0;
      if (query) {
        var pos = 0, idx;
        while ((idx = body.indexOf(query, pos)) !== -1) { count++; pos = idx + query.length; }
      }
      var match = !query || count > 0 || (card.textContent || '').toLowerCase().indexOf(query) !== -1;
      card.classList.toggle('is-hidden', !match);
      if (link && textById[id] !== undefined) {
        if (!link.dataset.base) link.dataset.base = link.getAttribute('href');
        link.setAttribute('href', count ? withParams(link.dataset.base, { q: raw }) : link.dataset.base);
      }
      if (hits) {
        hits.hidden = !count;
        hits.textContent = count ? count + (count === 1 ? ' match in the text' : ' matches in the text') : '';
      }
      if (match) shown++;
    });
    groups.forEach(function(g){ g.classList.toggle('is-hidden', !g.querySelector('.pb-card:not(.is-hidden)')); });
    if (status) {
      status.textContent = !query ? '' : (shown
        ? shown + (shown === 1 ? ' policy mentions ' : ' policies mention ') + '“' + raw + '”. Open one to see each match highlighted.'
        : 'No policy mentions “' + raw + '”.');
    }
  }

  if (input) {
    var timer;
    input.addEventListener('input', function(){ clearTimeout(timer); timer = setTimeout(search, 120); });
    if (params.get('q')) { input.value = params.get('q'); search(); }
    else if (input.value) search();
  }
  if (location.hash === '#policy-book' && embedded) window.addEventListener('load', function(){ reveal(book); });
})();
