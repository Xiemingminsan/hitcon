/* Shared behaviour for every page:
 *  1. Contact popup  – any link to "#contact" opens it (falls back to the
 *     footer's Contact Address block if JavaScript is off).
 *  2. Deep links into htmx components – e.g. index.html#svc-asset scrolls to
 *     (and opens) the service card once the services section has loaded.
 */
(function () {
  'use strict';

  var CONTACT = {
    address: 'Sarbet Karl Square at Dokimas Building, 2nd floor, Addis Ababa',
    poBox: 'P.O. Box 40779',
    phones: [
      { label: 'Office', text: '+251 (0)11 372 4949', tel: '+251113724949', icon: 'fa-phone-alt' },
      { label: 'Fax', text: '+251 (0)11 372 4949', icon: 'fa-fax' },
      { label: 'Mobile', text: '+251 (0)91 151 7974', tel: '+251911517974', icon: 'fa-mobile-alt' },
      { label: 'Mobile', text: '+251 (0)92 329 2961', tel: '+251923292961', icon: 'fa-mobile-alt' }
    ],
    emails: ['wubedam1@yahoo.com', 'abi2nets@yahoo.com'],
    mapLink: 'https://maps.app.goo.gl/fPYw7qMmfiz4qkNy8',
    mapEmbed: 'https://maps.google.com/maps?q=8.9963642,38.7301144&z=17&output=embed'
  };

  var modal, lastFocus;

  function row(icon, label, valueHtml) {
    return '<li class="flex items-start gap-3">' +
      '<span class="flex-shrink-0 w-9 h-9 rounded-full bg-primary/10 dark:bg-blue-900 text-primary dark:text-blue-300 flex items-center justify-center">' +
      '<i class="fas ' + icon + '"></i></span>' +
      '<span><span class="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">' + label + '</span>' +
      '<span class="text-gray-800 dark:text-gray-100">' + valueHtml + '</span></span></li>';
  }

  function buildModal() {
    var link = 'text-primary dark:text-blue-300 hover:text-secondary hover:underline';
    var items = CONTACT.phones.map(function (p) {
      var v = p.tel ? '<a class="' + link + '" href="tel:' + p.tel + '">' + p.text + '</a>' : p.text;
      return row(p.icon, p.label, v);
    }).join('') + CONTACT.emails.map(function (e) {
      return row('fa-envelope', 'E-mail', '<a class="' + link + ' break-all" href="mailto:' + e + '">' + e + '</a>');
    }).join('') + row('fa-inbox', 'Postal address', CONTACT.poBox);

    var el = document.createElement('div');
    el.id = 'contact-modal';
    el.className = 'fixed inset-0 z-[60] hidden items-center justify-center p-4 bg-black/60';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'contact-modal-title');
    el.innerHTML =
      '<div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" tabindex="-1" data-panel>' +
        '<div class="bg-primary text-white px-6 py-5 flex items-start justify-between rounded-t-lg">' +
          '<div><h2 id="contact-modal-title" class="text-2xl font-bold">Contact HITCON Engineering</h2>' +
          '<div class="w-16 h-1 bg-secondary mt-2"></div></div>' +
          '<button type="button" data-close class="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center" aria-label="Close">' +
          '<i class="fas fa-times text-lg"></i></button>' +
        '</div>' +
        '<div class="grid md:grid-cols-2 gap-6 p-6">' +
          '<ul class="space-y-4">' + items + '</ul>' +
          '<div>' +
            '<div class="flex items-start gap-3 mb-4">' +
              '<span class="flex-shrink-0 w-9 h-9 rounded-full bg-secondary/10 text-secondary flex items-center justify-center"><i class="fas fa-map-marker-alt"></i></span>' +
              '<span><span class="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Office</span>' +
              '<span class="text-gray-800 dark:text-gray-100">' + CONTACT.address + '</span></span>' +
            '</div>' +
            '<div class="rounded-lg overflow-hidden h-56 shadow">' +
              '<iframe data-src="' + CONTACT.mapEmbed + '" title="Map of the HITCON Engineering office" class="w-full h-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
            '</div>' +
            '<a href="' + CONTACT.mapLink + '" target="_blank" rel="noopener" class="inline-flex items-center mt-3 text-secondary font-semibold hover:underline">' +
              '<i class="fas fa-directions mr-2"></i>Get directions</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    el.addEventListener('click', function (ev) {
      if (ev.target === el || ev.target.closest('[data-close]')) close();
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { close(); return; }
      if (ev.key !== 'Tab') return;
      var f = el.querySelectorAll('a[href],button,iframe');
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { last.focus(); ev.preventDefault(); }
      else if (!ev.shiftKey && document.activeElement === last) { first.focus(); ev.preventDefault(); }
    });
    return el;
  }

  function open() {
    modal = modal || buildModal();
    var frame = modal.querySelector('iframe[data-src]');
    if (frame) { frame.src = frame.getAttribute('data-src'); frame.removeAttribute('data-src'); }
    lastFocus = document.activeElement;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    modal.querySelector('[data-close]').focus();
  }

  function close() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href="#contact"]');
    if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    open();
  });

  /* ---- deep links into components loaded by htmx ---- */
  var handledHash = null;
  function revealHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id || id === handledHash) return;
    if (id === 'contact') { handledHash = id; open(); return; }
    var target = document.getElementById(id);
    if (!target) return;               // not loaded yet – try again after the next htmx swap
    handledHash = id;
    if (target.classList.contains('service-card') && window.Alpine) {
      try { var d = Alpine.$data(target); if (d && 'open' in d) d.open = true; } catch (e) { /* ignore */ }
    }
    setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
  }

  document.addEventListener('htmx:afterSettle', revealHash);
  window.addEventListener('hashchange', function () { handledHash = null; revealHash(); });
  window.addEventListener('load', revealHash);
})();
