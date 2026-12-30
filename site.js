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
