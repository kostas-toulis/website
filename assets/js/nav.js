/* Mobile menu: progressive enhancement of the CSS-only hamburger.
   Without this script the hidden checkbox still opens and closes the menu.
   With it, the label becomes the control screen readers see (a button that
   reports open/closed), and the menu closes on Escape or a tap outside it. */
(function () {
  var toggle = document.getElementById('nav-toggle');
  var button = document.querySelector('label[for="nav-toggle"]');
  if (!toggle || !button) return;
  var nav = toggle.closest('.nav') || toggle.parentNode;
  var list = nav.querySelector('.nav__links');

  if (list) {
    if (!list.id) list.id = 'nav-links';
    button.setAttribute('aria-controls', list.id);
  }
  button.setAttribute('role', 'button');
  button.setAttribute('tabindex', '0');
  button.setAttribute('aria-label', toggle.getAttribute('aria-label') || '');
  button.removeAttribute('aria-hidden');
  // The checkbox now only stores state: keep it out of focus and the a11y tree.
  toggle.setAttribute('tabindex', '-1');
  toggle.setAttribute('aria-hidden', 'true');

  function sync() {
    button.setAttribute('aria-expanded', toggle.checked ? 'true' : 'false');
  }
  function close(returnFocus) {
    if (!toggle.checked) return;
    toggle.checked = false;
    sync();
    if (returnFocus) button.focus();
  }

  toggle.addEventListener('change', sync);
  // Clicking a label focuses its checkbox; send that focus to the button.
  toggle.addEventListener('focus', function () { button.focus(); });
  button.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle.click();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') close(nav.contains(document.activeElement));
  });
  // pointerdown rather than click: iOS Safari does not send clicks from taps
  // on non-interactive page areas.
  document.addEventListener('pointerdown', function (e) {
    if (toggle.checked && !nav.contains(e.target)) close(false);
  });
  sync();
})();
