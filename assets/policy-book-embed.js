/* Puts the Walton County Financial Policy Book on another website.

   Paste where the book should appear:

     <div data-walton-policy-book></div>
     <script src="https://final2027.budget-waltoncountyfl.com/assets/policy-book-embed.js" async></script>

   Add data-policy="travel" (or any policy id, such as reserve or grants) to
   open one policy instead of the contents. The frame grows to fit the page,
   so the host page scrolls normally and never shows a second scroll bar. */
(function(){
  var script = document.currentScript;
  var src = script && script.src ? script.src : 'https://final2027.budget-waltoncountyfl.com/assets/policy-book-embed.js';
  var pagesBase = new URL('../pages/', src);
  var frames = [];

  function mount(el){
    if (el.getAttribute('data-pb-ready')) return;
    el.setAttribute('data-pb-ready', 'true');
    var policy = (el.getAttribute('data-policy') || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
    var url = new URL(policy ? 'policy-' + policy + '.html' : 'financial-policies.html', pagesBase);
    url.searchParams.set('embed', 'policy-book');
    var frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = el.getAttribute('data-title') || 'Walton County Financial Policy Book';
    frame.setAttribute('loading', 'lazy');
    frame.style.cssText = 'display:block;width:100%;height:1200px;border:0;overflow:hidden;background:#f5faff';
    el.appendChild(frame);
    frames.push({ frame: frame, loads: 0 });
  }

  function start(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-walton-policy-book]'), mount);
  }

  window.addEventListener('message', function(e){
    if (e.origin !== pagesBase.origin || !e.data || e.data.type !== 'wc-policy-book') return;
    var entry = null;
    frames.forEach(function(f){ if (f.frame.contentWindow === e.source) entry = f; });
    if (!entry) return;
    var frame = entry.frame;
    if (typeof e.data.height === 'number' && e.data.height > 0) frame.style.height = Math.ceil(e.data.height) + 'px';
    var frameTop = frame.getBoundingClientRect().top + window.pageYOffset;
    if (e.data.loaded) {
      // A new page opened inside the frame: bring its top into view.
      if (entry.loads++ > 0 && frame.getBoundingClientRect().top < 0) window.scrollTo(0, frameTop - 16);
    }
    if (typeof e.data.scrollTo === 'number') window.scrollTo(0, frameTop + e.data.scrollTo);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
