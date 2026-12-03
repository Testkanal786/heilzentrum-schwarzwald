/* Heilzentrum Schwarzwald – kleine Helfer. Ohne externe Dienste. */
{
  /* Menü am Handy */
  const mk = document.querySelector('.menu-knopf'), nav = document.getElementById('hauptnav');
  if (mk && nav) mk.addEventListener('click', () => {
    const offen = nav.classList.toggle('auf');
    mk.setAttribute('aria-expanded', offen ? 'true' : 'false');
  });

  /* Barrierearme Ansicht: optional, wird im Browser gemerkt */
  const root = document.documentElement;
  const schalter = document.querySelectorAll('.ba-schalter');
  const zeigen = () => {
    const an = root.classList.contains('ba');
    schalter.forEach(b => {
      b.setAttribute('aria-pressed', an ? 'true' : 'false');
      b.textContent = an ? b.dataset.an : b.dataset.aus;
    });
  };
  schalter.forEach(b => b.addEventListener('click', () => {
    root.classList.toggle('ba');
    try { localStorage.setItem('hz-ansicht', root.classList.contains('ba') ? 'ba' : 'std'); } catch (e) {}
    zeigen();
  }));
  zeigen();

  /* Großansicht für Fotos (PhotoSwipe 5, lokal in /lib) */
  if (window.PhotoSwipeLightbox && document.querySelector('.galerie')) {
    const de = root.lang === 'de';
    const lb = new PhotoSwipeLightbox({
      gallery: '.galerie',
      children: 'a',
      pswpModule: window.PhotoSwipe,
      returnFocus: false,
      wheelToZoom: true,
      bgOpacity: 0.94,
      secondaryZoomLevel: z => z.fit * 2.5,
      maxZoomLevel: z => z.fit * 5,
      bgClickAction: 'close',
      imageClickAction: 'zoom',
      closeTitle: de ? 'Schließen' : 'Close',
      zoomTitle: de ? 'Vergrößern' : 'Zoom',
      arrowPrevTitle: de ? 'Vorheriges Foto' : 'Previous photo',
      arrowNextTitle: de ? 'Nächstes Foto' : 'Next photo',
      /* Am Handy: Tipp ins Leere schließt, Tipp aufs Bild blendet die Leiste ein/aus */
      tapAction: (p, e) => {
        const k = e.target.classList;
        if (k.contains('pswp__item') || k.contains('pswp__zoom-wrap')) lb.pswp.close();
        else lb.pswp.element.classList.toggle('pswp--ui-visible');
      }
    });
    lb.on('afterInit', () => lb.pswp.element.setAttribute('aria-label', de ? 'Großansicht' : 'Photo viewer'));
    lb.on('beforeOpen', () => { if (document.activeElement) document.activeElement.blur(); });
    lb.init();
  }

  /* Bewegung mit Motion (lokal in /lib): Einblenden beim Scrollen, ruhige Titelbilder */
  if (root.classList.contains('anim')) {
    try {
      const { animate, inView, stagger } = window.Motion;
      const ease = [0.2, 0.7, 0.2, 1];
      // Titelbilder zoomen langsam heraus, Sonnenbalken zieht sich auf
      animate('.held>img, .bildtitel>img', { scale: [1.08, 1] }, { duration: 2.4, ease: 'easeOut' });
      animate('.sun', { scaleX: [0, 1] }, { duration: 0.9, delay: 0.6, ease });
      // Gruppen: Kinder erscheinen nacheinander
      const gruppen = ['.streifen', '.fotokarten', '.mosaik', '.raster', '.fakten', '.zweispalt .rechts', '.dl', '.vorstandzeile', '.leit-grid'];
      gruppen.forEach(sel => document.querySelectorAll(sel).forEach(g => {
        const kinder = [...g.children];
        inView(g, () => { animate(kinder, { opacity: [0, 1], y: [28, 0] }, { duration: 0.7, delay: stagger(0.09), ease }); }, { amount: 0.12 });
      }));
      // Einzelne Elemente
      const einzeln = '.band h2, .zitat, .trennzeile, .kopfzeile>div, .titel h1, .titel p, .text>*';
      document.querySelectorAll(einzeln).forEach(el => {
        if (gruppen.some(g => el.closest(g) && el.closest(g) !== el)) return;
        inView(el, () => { animate(el, { opacity: [0, 1], y: [20, 0] }, { duration: 0.65, ease }); }, { amount: 0.2 });
      });
    } catch (e) {
      root.classList.remove('anim'); // ohne Bibliothek: alles sofort sichtbar
    }
  }
}
