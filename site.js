// Les vidéos YouTube ne se chargent qu'au clic : aucune donnée n'est envoyée à YouTube avant.
document.querySelectorAll('[data-lecture]').forEach(function (b) {
  b.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.lecture + (b.dataset.lecture.indexOf('?') < 0 ? '?' : '&') + 'autoplay=1&rel=0';
    f.title = b.dataset.titre;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    b.parentNode.replaceChildren(f);
    f.focus();
  });
});

// Mesure d'audience Google Analytics 4, sans publicité, seulement après consentement (Loi 25).
// Propriété « ExpliVue – Site », flux https://explivue.ca (mesures améliorées désactivées).
// Rien n'est chargé avant « Accepter ».
(function () {
  var GA_ID = 'G-ZM7MMF42EP';
  var CLE = 'explivue-consentement-mesure'; // 'oui' ou 'non'
  function lire() { try { return localStorage.getItem(CLE); } catch (e) { return null; } }
  function ecrire(v) { try { localStorage.setItem(CLE, v); } catch (e) {} }

  var charge = false;
  function activer() {
    if (charge) return;
    charge = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 395 * 24 * 3600 });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    document.addEventListener('click', function (ev) {
      var v = ev.target.closest('[data-lecture]'), a = ev.target.closest('a[href*="youtube.com/"],a[href*="youtu.be/"]');
      if (v) gtag('event', 'lecture_video', { video_title: v.dataset.titre });
      else if (a) gtag('event', 'clic_youtube', { link_url: a.href });
    }, true);
  }
  function retirer() {
    // Coupe d'abord la mesure, sinon gtag réécrit ses témoins, puis les efface.
    window['ga-disable-' + GA_ID] = true;
    if (window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
    document.cookie.split(';').forEach(function (c) {
      var nom = c.split('=')[0].trim();
      if (nom.indexOf('_ga') === 0) ['', '; domain=explivue.ca'].forEach(function (d) {
        document.cookie = nom + '=; Max-Age=0; path=/' + d;
      });
    });
  }
  function bandeau(ev) {
    if (document.getElementById('consent')) return;
    var b = document.createElement('div');
    b.id = 'consent';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Préférences de témoins');
    b.innerHTML = '<p>Nous aimerions mesurer les visites de ce site avec Google Analytics, sans publicité. L’acceptez-vous ? Moins de 14 ans : demandez à un parent. <a href="/confidentialite.html">Politique de confidentialité</a></p>' +
      '<div><button type="button" data-v="non">Refuser</button><button type="button" data-v="oui">Accepter</button></div>';
    b.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-v');
      if (!v) return;
      ecrire(v);
      b.remove();
      if (v === 'oui') activer();
      else if (charge) { retirer(); location.reload(); }
    });
    document.body.appendChild(b);
    if (ev) b.querySelector('button').focus();
  }

  var l = document.createElement('button');
  l.type = 'button';
  l.className = 'lien-consent';
  l.textContent = 'Préférences de témoins';
  l.addEventListener('click', bandeau);
  document.querySelector('footer .bas').append(' · ', l);

  var choix = lire();
  if (choix === 'oui') activer();
  else if (choix !== 'non') bandeau();
})();
