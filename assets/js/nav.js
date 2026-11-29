/* Mobile menu: progressive enhancement of the CSS-only hamburger.
   Without this script the hidden checkbox + label still open and close the
   menu. With it, the label is swapped for a native <button> (aria-expanded,
   aria-controls), the checkbox is hidden from focus and the a11y tree while
   still driving the CSS :checked state, and the menu closes on Escape,
   outside tap, or resizing back to the desktop layout. */
(function () {
  var toggle = document.getElementById('nav-toggle');
  var label = document.querySelector('label[for="nav-toggle"]');
  if (!toggle || !label) return;
  var nav = toggle.closest('.nav') || toggle.parentNode;
  var list = nav.querySelector('.nav__links');

  var button = document.createElement('button');
  button.type = 'button';
  button.className = label.className;
  button.setAttribute('aria-label', 'Μενού πλοήγησης');
  button.setAttribute('aria-expanded', toggle.checked ? 'true' : 'false');
  while (label.firstChild) button.appendChild(label.firstChild);
  if (list) {
    if (!list.id) list.id = 'nav-links';
    button.setAttribute('aria-controls', list.id);
  }
  label.parentNode.replaceChild(button, label);
  // Keep checkbox strictly as CSS :checked state, out of focus and a11y tree.
  toggle.hidden = true;

  function sync() {
    button.setAttribute('aria-expanded', toggle.checked ? 'true' : 'false');
  }
  function close(returnFocus) {
    if (!toggle.checked) return;
    toggle.checked = false;
    sync();
    if (returnFocus) button.focus();
  }

  button.addEventListener('click', function () {
    toggle.checked = !toggle.checked;
    sync();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      close(nav.contains(document.activeElement));
    }
  });
  // pointerdown rather than click: iOS Safari does not send clicks from taps
  // on non-interactive page areas.
  document.addEventListener('pointerdown', function (e) {
    if (toggle.checked && !nav.contains(e.target)) close(false);
  });
  if (window.matchMedia) {
    var desktop = window.matchMedia('(min-width: 961px)');
    var onBreakpoint = function (e) { if (e.matches) close(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint);
    else if (desktop.addListener) desktop.addListener(onBreakpoint);
  }
})();
