/* "Send a comment" button: opens the County's Budget Comment form in a new tab.
   The form is managed in the County website's Form Center, not here. To hide the
   button everywhere, set FORM_URL to ''. See scripts/budget-comments/README.md. */
(function () {
  'use strict';
  const FORM_URL = 'https://www.mywaltonfl.gov/FormCenter/OMB-19/Budget-Comment-163';
  const content = document.getElementById('content');
  if (!FORM_URL || !content) return;

  // FY 2028 request forms are department pages opened in that page's frame;
  // staff filling one out don't need the public comment button.
  try {
    if (window.parent !== window && /\/fy2028-budget-requests(\.html)?$/.test(window.parent.location.pathname)) return;
  } catch (error) { /* another site's frame: show the button as usual */ }

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = '../assets/css/budget-comments.min.css?v=bae045cd81';
  document.head.append(styles);

  const button = document.createElement('a');
  button.className = 'wc-comment-open-button';
  button.href = FORM_URL;
  button.target = '_blank';
  button.rel = 'noopener';
  button.textContent = 'Send a comment';
  button.setAttribute('aria-label', 'Send a comment (opens the County form in a new tab)');

  // The button sits at the top right beside the page title, or under the title
  // on phones. Pages draw their content after loading, so it waits for one.
  const phone = matchMedia('(max-width:640px)');
  const place = () => {
    const title = content.querySelector('.page-title');
    const name = title?.textContent.trim();
    if (!name || /^Loading/.test(name)) return;
    const first = title.previousElementSibling?.matches('.page-eyebrow') ? title.previousElementSibling : title;
    if (phone.matches) { if (title.nextElementSibling !== button) title.after(button); }
    else if (first.previousElementSibling !== button) first.before(button);
  };
  place();
  phone.addEventListener('change', place);
  new MutationObserver(place).observe(content, { childList: true, subtree: true });
})();
