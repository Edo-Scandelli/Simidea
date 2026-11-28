/* ==========================================================================
   SIMIDEA — interazioni homepage
   Vanilla JS, nessuna dipendenza. Tutto disattivato con prefers-reduced-motion.
   ========================================================================== */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const mqMobile = window.matchMedia('(max-width: 860px)');

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp  = (a, b, t) => a + (b - a) * t;

  /* ----------------------------------------------- dentro la web app */
  /* Aperto dall'icona sulla schermata Home il sito diventa "app": barra in
     basso al posto del menu, avvio corto, footer ridotto, dissolvenza tra le
     pagine. Tutto appeso a html.is-app: nel browser non cambia niente.
     ?webapp in fondo alla URL simula l'app da computer; la dissolvenza tra
     le pagine se lo porta dietro, cosi' l'anteprima regge la navigazione. */
  const anteprimaWebapp = new URLSearchParams(location.search).has('webapp');
  const inWebapp = anteprimaWebapp
    || matchMedia('(display-mode: standalone)').matches
    || navigator.standalone === true;
  if (inWebapp) document.documentElement.classList.add('is-app');

  if (inWebapp) {
    const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const VOCI = [
      { href: '/',         nome: 'Home',     d: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>' },
      { href: '/servizi',  nome: 'Servizi',  d: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>' },
      { href: '/progetti', nome: 'Progetti', d: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m3.5 16 5-4.5 4 3.5 3-2.5 5 4"/><circle cx="15.5" cy="9.5" r="1.4"/>' },
      { href: '/studio',   nome: 'Studio',   d: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>' },
      { href: '/avvento',  nome: 'Avvento',  d: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9Zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9Z"/>' },
      { href: '#contatti', nome: 'Contatti', d: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/>' },
    ];
    const qui = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
    const attiva = v => v.href === '/' ? qui === '/' : qui.startsWith(v.href);

    const barra = document.createElement('nav');
    barra.className = 'tabbar';
    barra.setAttribute('aria-label', 'Navigazione');
    barra.style.setProperty('--voci', VOCI.length);
    barra.innerHTML = '<span class="tabbar__luce" aria-hidden="true"></span>' + VOCI.map(v => `
      <a class="tabbar__voce" href="${v.href}"${attiva(v) ? ' aria-current="page"' : ''}>
        ${ico(v.d)}<span>${v.nome}</span>
      </a>`).join('');
    // la pillola sta sotto la voce della pagina; sulle pagine senza voce
    // (blog, legali) non c'e'
    const acceso = VOCI.findIndex(attiva);
    if (acceso >= 0) barra.style.setProperty('--i', acceso);
    // al tocco scivola subito verso la voce scelta, mentre la pagina sfuma
    $$('.tabbar__voce', barra).forEach((a, i) => a.addEventListener('click', () => {
      if (VOCI[i].href.startsWith('#')) return;
      barra.style.setProperty('--i', i);
      $$('.tabbar__voce', barra).forEach((x, k) => k === i
        ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    }));
    document.body.append(barra);
  }

  /* ------------------------------------------------ intro neon al caricamento */
  /* Tre fasi: il tubo si traccia, si accende, lo strato si ritira.
     Un timeout di sicurezza smonta tutto comunque, così un'animazione
     mancata non può lasciare la pagina coperta. */
  /* Si gioca una volta per sessione: tornando sulla home da un'altra pagina
     non si rivede. sessionStorage si svuota chiudendo la scheda, quindi una
     visita nuova la rivede comunque. In finestra privata può lanciare
     un'eccezione: in quel caso l'intro parte, non si rompe niente. */
  const intro = $('#intro');
  let introGiaVista = false;
  try { introGiaVista = sessionStorage.getItem('simidea:intro') === '1'; } catch {}

  if (intro && !reduced && !introGiaVista && inWebapp) {
    /* nell'app il neon si vedrebbe a ogni apertura: solo il marchio gia'
       acceso che compare e si dissolve, meno di un secondo */
    try { sessionStorage.setItem('simidea:intro', '1'); } catch {}
    const root = document.documentElement;
    root.classList.add('intro-on', 'intro-app');
    const smonta = () => {
      root.classList.remove('intro-on', 'intro-app', 'intro-out');
      intro.remove();
    };
    setTimeout(() => root.classList.add('intro-out'), 550);
    setTimeout(smonta, 1150);
  } else if (intro && !reduced && !introGiaVista) {
    try { sessionStorage.setItem('simidea:intro', '1'); } catch {}
    const root = document.documentElement;
    const T_TRACCIA = 1050;   // solo la lampadina: la scritta non c'e' piu'
    const T_ACCENDI = 780;
    const T_VIA     = 600;    // totale ~2,4s

    root.classList.add('intro-on', 'intro-draw');
    document.body.classList.add('is-locked');

    let smontato = false;
    const smonta = () => {
      if (smontato) return;
      smontato = true;
      root.classList.remove('intro-on', 'intro-draw', 'intro-on-light', 'intro-out');
      document.body.classList.remove('is-locked');
      intro.remove();
    };

    setTimeout(() => root.classList.add('intro-on-light'), T_TRACCIA);
    setTimeout(() => root.classList.add('intro-out'), T_TRACCIA + T_ACCENDI);
    setTimeout(smonta, T_TRACCIA + T_ACCENDI + T_VIA);
    // rete di sicurezza: qualunque cosa vada storta, dopo 6s lo strato non c'è più
    setTimeout(smonta, 6000);
    // e si può sempre saltare
    intro.addEventListener('click', smonta);
    addEventListener('keydown', e => { if (e.key === 'Escape') smonta(); }, { once: true });
  } else if (intro) {
    intro.remove();
  }

  /* ---------------------------------------------------------------- anno */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ------------------------------------------------------- menu mobile */
  const burger = $('#burger');
  const menu   = $('#menu');

  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.dataset.open = String(open);
    document.body.classList.toggle('is-locked', open);
  };

  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    mqMobile.addEventListener('change', e => { if (!e.matches) setMenu(false); });
  }

  /* --------------------------------------------------------- reveal on scroll */
  /* I titoli con <br> diventano righe mascherate: ogni riga sale da sotto
     un taglio, con ritardo progressivo. */
  $$('[data-lines]').forEach(el => {
    const righe = el.innerHTML.split(/<br\s*\/?>/i).map(s => s.trim()).filter(Boolean);
    if (righe.length < 2) return;
    el.innerHTML = righe
      .map((r, i) => `<span class="line" style="--i:${i}"><span>${r}</span></span>`)
      .join('');
    el.classList.add('lines');
    el.removeAttribute('data-reveal');   // la maschera sostituisce la dissolvenza
    el.dataset.revealLines = '';
  });

  const revealables = $$('[data-reveal], [data-reveal-lines]');
  if (revealables.length) {
    if (reduced) {
      revealables.forEach(el => el.classList.add('is-in'));
    } else {
      // Due osservatori con un compito ciascuno: entrare un po' prima del
      // bordo inferiore, e azzerarsi solo quando l'elemento è del tutto
      // fuori schermo — così l'uscita non si vede mai a metà pagina e
      // rientrando l'animazione si ripete.
      const entra = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-in'); });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });

      const esce = new IntersectionObserver(es => {
        es.forEach(e => { if (!e.isIntersecting) e.target.classList.remove('is-in'); });
      }, { rootMargin: '0px', threshold: 0 });

      revealables.forEach(el => { entra.observe(el); esce.observe(el); });
    }
  }

  /* ------------------------------------ manifesto: rivelazione parola per parola */
  const split = $('[data-split]');
  if (split) {
    // avvolge ogni parola preservando <em> e gli altri inline
    const wrapWords = (node) => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          if (parts.length < 2) return;
          const frag = document.createDocumentFragment();
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            frag.appendChild(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrapWords(child);
        }
      });
    };
    wrapWords(split);

    const words = $$('.w', split);
    if (reduced) {
      words.forEach(w => w.classList.add('on'));
    } else {
      const paint = () => {
        const r = split.getBoundingClientRect();
        // Parte appena il blocco entra e finisce quando è tutto a schermo:
        // la corsa dipende dall'altezza del testo, non da una distanza fissa,
        // così non si scorre mai oltre l'ultima riga per vederla accendersi.
        const start = window.innerHeight * 0.92;
        const span  = r.height + window.innerHeight * 0.38;
        const p = clamp((start - r.top) / span, 0, 1);
        const upTo = Math.ceil(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < upTo));
      };
      onScroll(paint);
      paint();
    }
  }

  /* ------------------------------------------ nav: nascondi/mostra + tema */
  const nav = $('#nav');
  if (nav) {
    const sections = $$('[data-nav]');

    const paintNav = () => {
      const y = window.scrollY;
      const probe = nav.getBoundingClientRect().bottom - 8;

      // tema in base alla sezione sotto la barra
      let theme = 'dark';
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) { theme = s.dataset.nav; break; }
      }
      nav.dataset.theme = theme;
      nav.dataset.surface = theme;   // serve anche al cursore

      // resta sempre visibile: scorrendo si limita a compattarsi
      nav.dataset.compact = String(y > 40);
    };

    onScroll(paintNav);
    paintNav();

    // voce attiva
    // solo le voci che puntano a un'ancora: le altre sono pagine esterne
    const links = $$('.nav__links a[href^="#"]');
    const targets = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    if (targets.length) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          links.forEach(a => a.removeAttribute('aria-current'));
          const active = links.find(a => a.getAttribute('href') === '#' + e.target.id);
          if (active) active.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      targets.forEach(t => spy.observe(t));
    }
  }

  /* ----------------------------------------- servizi: scala delle card impilate */
  const cards = $$('[data-card]');
  if (cards.length && !reduced) {
    const paintCards = () => {
      const vh = window.innerHeight;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // le card sono tutte incollate allo stesso `top`: l'unico segnale utile
        // è quanto la card successiva si è già sovrapposta a questa.
        const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
        const p = clamp((vh - next.getBoundingClientRect().top) / (vh - stickyTop), 0, 1);
        card.style.transform = `scale(${(1 - p * 0.06).toFixed(4)})`;
        card.style.filter = `brightness(${(1 - p * 0.22).toFixed(3)})`;
      });
    };
    onScroll(paintCards);
    onResize(paintCards);
    paintCards();
  }

  /* ------------------------------------------ progetti: scroll orizzontale pinnato */
  const workSection = $('#progetti');
  const track       = $('#workTrack');
  const viewport    = $('#workViewport');
  const bar         = $('#workBar');
  const idxOut      = $('#workIndex');

  if (workSection && track && viewport) {
    let distance = 0;
    let current = 0, target = 0;
    let running = false;

    const measure = () => {
      if (mqMobile.matches || reduced) {
        workSection.style.height = '';
        track.style.transform = '';
        distance = 0;
        return;
      }
      distance = Math.max(0, track.scrollWidth - viewport.clientWidth);
      // altezza dello "scroll virtuale": 1 schermata + la distanza da percorrere
      workSection.style.height = `${window.innerHeight + distance}px`;
    };

    const progress = () => {
      const r = workSection.getBoundingClientRect();
      return clamp(-r.top / (workSection.offsetHeight - window.innerHeight), 0, 1);
    };

    const tick = () => {
      current = lerp(current, target, 0.12);
      if (Math.abs(target - current) < 0.15) current = target;
      track.style.transform = `translate3d(${-current}px,0,0)`;
      if (Math.abs(target - current) > 0.15) {
        requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const paintWork = () => {
      if (!distance) {
        if (bar) bar.style.transform = 'scaleX(0)';
        return;
      }
      const p = progress();
      target = p * distance;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (idxOut) {
        const total = $$('.project', track).length - 1; // esclude la card CTA
        const n = clamp(Math.round(p * (total - 1)) + 1, 1, total);
        idxOut.textContent = String(n).padStart(2, '0');
      }
      if (!running) { running = true; requestAnimationFrame(tick); }
    };

    measure();
    paintWork();
    onScroll(paintWork);
    onResize(() => { measure(); current = target; paintWork(); });
    window.addEventListener('load', () => { measure(); paintWork(); });
  }

  /* ------------------------------------------- filigrana del marchio nella hero */
  const watermark = $('.hero__watermark');
  if (watermark && !reduced) {
    const paintMark = () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      watermark.style.transform = `translate3d(0, ${(y * 0.09).toFixed(1)}px, 0) scale(${(1 + y / 9000).toFixed(4)})`;
    };
    onScroll(paintMark);
    paintMark();
  }

  /* --------------------------------------------------------------- parallax */
  const parallaxImgs = $$('[data-parallax]');

  if (parallaxImgs.length && !reduced) {
    const paintParallax = () => {
      const vh = window.innerHeight;

      parallaxImgs.forEach(img => {
        const r = img.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const amt = parseFloat(img.dataset.parallax) || 0.1;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = `scale(1.06) translate3d(0, ${(-p * amt * 100).toFixed(2)}px, 0)`;
      });
    };
    onScroll(paintParallax);
    onResize(paintParallax);
    paintParallax();
  }

  /* ------------------------------------------------------------- cursore */
  const cur = $('#cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cur && finePointer && !reduced) {
    document.documentElement.classList.add('has-cursor');
    const ring = $('.cursor__ring', cur);
    const dot  = $('.cursor__dot', cur);
    const RING = 34, DOT = 7;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my, dx = mx, dy = my;
    let scale = 1, scaleTo = 1;
    let last = null, raf = null;

    const frame = () => {
      rx = lerp(rx, mx, 0.16);  ry = lerp(ry, my, 0.16);
      dx = lerp(dx, mx, 0.45);  dy = lerp(dy, my, 0.45);
      scale = lerp(scale, scaleTo, 0.18);

      ring.style.transform =
        `translate3d(${(rx - RING / 2).toFixed(1)}px, ${(ry - RING / 2).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      dot.style.transform =
        `translate3d(${(dx - DOT / 2).toFixed(1)}px, ${(dy - DOT / 2).toFixed(1)}px, 0)`;

      const settled = Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1 &&
                      Math.abs(scaleTo - scale) < 0.002;
      raf = settled ? null : requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (cur.dataset.on !== 'true') { rx = dx = mx; ry = dy = my; cur.dataset.on = 'true'; }

      // il target è già l'elemento sotto: il cursore ha pointer-events: none
      const el = e.target;
      if (el !== last) {
        last = el;
        const surf = el.closest?.('[data-surface], [data-nav]');
        cur.dataset.surface = surf ? (surf.dataset.surface || surf.dataset.nav) : 'dark';

        const state = el.closest?.('a, button, [data-magnetic]') ? 'link'
                    : el.closest?.('.project, .shot, .card__media') ? 'media'
                    : '';
        cur.dataset.state = state;
        scaleTo = state === 'link' ? 1.85 : state === 'media' ? 2.5 : 1;
      }
      kick();
    }, { passive: true });

    // feedback al clic
    window.addEventListener('pointerdown', () => { scaleTo *= 0.78; kick(); });
    window.addEventListener('pointerup',   () => { scaleTo /= 0.78; kick(); });

    const hide = () => { cur.dataset.on = 'false'; };
    document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) hide(); });
    window.addEventListener('blur', hide);
  }

  /* ------------------------------------------------------ bottoni magnetici */
  /* Il bottone si sposta sotto al cursore: se ascoltassimo pointermove
     sull'elemento, ogni spostamento farebbe scattare pointerleave e il
     bottone oscillerebbe. Quindi ascoltiamo la finestra e calcoliamo il
     centro "a riposo", sottraendo la traslazione già applicata. */
  const magnets = $$('[data-magnetic]');
  if (magnets.length && !isTouch && !reduced) {
    const STRENGTH = 0.16;
    const MAX      = 9;     // px: oltre questo non si muove più
    const RADIUS   = 70;    // px oltre il bordo entro cui reagisce

    const state = magnets.map(el => ({ el, tx: 0, ty: 0, cx: 0, cy: 0 }));
    let raf = null;

    const frame = () => {
      let moving = false;
      for (const s of state) {
        s.cx = lerp(s.cx, s.tx, 0.16);
        s.cy = lerp(s.cy, s.ty, 0.16);
        if (Math.abs(s.tx - s.cx) > 0.08 || Math.abs(s.ty - s.cy) > 0.08) moving = true;
        else { s.cx = s.tx; s.cy = s.ty; }
        s.el.style.transform = (s.cx || s.cy)
          ? `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`
          : '';
      }
      raf = moving ? requestAnimationFrame(frame) : null;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      for (const s of state) {
        const r = s.el.getBoundingClientRect();
        // centro a riposo = centro attuale meno lo spostamento già applicato
        const cx = r.left + r.width / 2 - s.cx;
        const cy = r.top + r.height / 2 - s.cy;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const inside = Math.abs(dx) < r.width / 2 + RADIUS &&
                       Math.abs(dy) < r.height / 2 + RADIUS;
        s.tx = inside ? clamp(dx * STRENGTH, -MAX, MAX) : 0;
        s.ty = inside ? clamp(dy * STRENGTH, -MAX, MAX) : 0;
      }
      kick();
    }, { passive: true });

    window.addEventListener('blur', () => {
      state.forEach(s => { s.tx = 0; s.ty = 0; });
      kick();
    });
  }

  /* --------------------------------- voci che puntano a pagine non ancora fatte */
  $$('[data-soon]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  /* ----------------------------------------------- scroll fluido sulle ancore */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const el = document.querySelector(id);
      if (!el) return;
      // sezione non renderizzata (es. nascosta dall'anteprima): non saltare a vuoto
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') { e.preventDefault(); return; }
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ------------------------------------------------------------- utilities */
  /* ------------------------------------------------------- popup avvisi */
  /* Il popup che compare all'apertura (prima la promo Simideals, ora i buoni
     regalo). Costruito qui e non nel markup: cosi' sta in un posto solo e
     compare su tutte le pagine. Senza JS non appare, ed e' giusto — e'
     promozione, non contenuto.

     DA AGGIORNARE QUANDO CAMBIA L'AVVISO: basta toccare AVVISI. Esce il
     primo della lista che e' in corso oggi (quindi il piu' urgente va in cima).
     - dal/al: date di inizio e fine (al: null = nessuna scadenza).
     - chiave: una per ogni avviso, cosi' chi ha chiuso il vecchio vede il
       nuovo. Va elencata nella cookie policy (qui e nella landing).
     - nonSu: pagina dove non deve uscire (quella di cui parla).
     - righe: le pillole in vetro; ogni riga e' un elenco di pezzi separati
       da un punto. L'ultima riga e' la piu' "accesa".
     Simideals (15/10 - 15/11/2026): vedi git, commit 6675ee9. */
  const SUMUP_BUONI = 'https://giftcards.sumup.com/order/MKK0R97Z';
  const AVVISI = [
    {
      id:      'avvento',
      dal:     '2026-11-28',
      // prima che si apra la prima casella: stesso avviso, ma "in arrivo"
      apre:    '2026-12-01',
      prima: {
        eyebrow: 'Dal 1° dicembre',
        azioni: [{ testo: 'Scopri il calendario', href: '/avvento', classe: 'btn--orange' }],
      },
      al:      '2026-12-24',
      chiave:  'simidea:popup-avvento',
      nonSu:   '/avvento',
      eyebrow: 'Dal 1° al 24 dicembre',
      titolo:  "Il calendario dell'avvento.",
      periodo: 'Ogni giorno una casella, ogni casella un regalo',
      righe: [
        ['Sfondi', 'Consigli di design'],
        ['Checklist per il tuo brand'],
        ['Sconti fino al 30%'],
      ],
      azioni: [
        { testo: 'Apri la casella di oggi', href: '/avvento#oggi', classe: 'btn--orange' },
      ],
    },
    {
      id:      'buoni',
      dal:     '2026-11-16',
      al:      null,
      chiave:  'simidea:popup-buoni',
      eyebrow: 'Novità',
      titolo:  'Buoni regalo.',
      periodo: "Regala un'idea a chi vuoi",
      righe: [
        ['50 €', '75 €', '100 €'],
        ['150 €', '300 €', '500 €'],
        ['Importo libero'],
      ],
      azioni: [
        { testo: 'Regala un buono', href: SUMUP_BUONI, esterno: true, classe: 'btn--orange' },
        { testo: 'Scopri di più',   href: '/#buoni-regalo',            classe: 'btn--ghost' },
      ],
    },
  ];
  const inCorso = a => new Date() >= new Date(a.dal + 'T00:00:00')
    && (!a.al || new Date() <= new Date(a.al + 'T23:59:59'));

  /* ?promo in fondo alla URL lo mostra comunque, anche fuori dalle date e anche
     se e' gia' stato chiuso (?promo=avvento sceglie quale). Serve per farlo
     vedere al cliente: e' solo un'anteprima. */
  const qsPromo = new URLSearchParams(location.search);
  const promoForzata = qsPromo.has('promo');
  const PROMO = promoForzata
    ? (AVVISI.find(a => a.id === qsPromo.get('promo')) || AVVISI.find(inCorso) || AVVISI[0])
    : AVVISI.find(inCorso);
  const prima = a => !!a?.apre && new Date() < new Date(a.apre + 'T00:00:00');
  if (PROMO && prima(PROMO)) Object.assign(PROMO, PROMO.prima);
  const quiPagina = location.pathname.replace(/\.html$/, '');

  let promoGiaVista = false;
  try { promoGiaVista = !!PROMO && sessionStorage.getItem(PROMO.chiave) === '1'; } catch {}

  /* la fascia del calendario in home: solo nei giorni del calendario */
  const fasciaAvvento = $('[data-avvento]');
  if (fasciaAvvento && (inCorso(AVVISI[0]) || qsPromo.has('avvento'))) {
    fasciaAvvento.hidden = false;
    if (prima(AVVISI[0])) {
      fasciaAvvento.href = '/avvento';
      const vai = $('.av-fascia__vai', fasciaAvvento);
      if (vai) vai.firstChild.textContent = 'Si apre il 1° dicembre ';
    }
  }

  // nell'app niente popup all'apertura: si entra dritti nei contenuti
  if (PROMO && (promoForzata || (!promoGiaVista && !inWebapp && quiPagina !== PROMO.nonSu))) {
    // l'intro dura ~2,4s: il popup aspetta che abbia finito
    const introHaGiocato = !!intro && !reduced && !introGiaVista;
    const ritardo = introHaGiocato ? 3400 : 1300;

    setTimeout(() => {
      if (!promoForzata) { try { sessionStorage.setItem(PROMO.chiave, '1'); } catch {} }

      const n = PROMO.righe.length;
      const righe = PROMO.righe.map((pezzi, i) => `
        <li class="promo__riga" style="--f:${n > 1 ? (i / (n - 1)).toFixed(2) : 1}">
          <span class="promo__stella" aria-hidden="true">✦</span>
          ${pezzi.map(x => `<span>${x}</span>`).join('<span class="promo__freccia" aria-hidden="true">·</span>')}
        </li>`).join('');

      const azioni = PROMO.azioni.map(a => `
        <a class="btn ${a.classe}" href="${a.href}"${a.esterno ? ' target="_blank" rel="noopener"' : ''}>
          ${a.testo}
          ${a.classe === 'btn--orange' ? '<svg class="ico" aria-hidden="true"><use href="#s-arrow"/></svg>' : ''}
        </a>`).join('');

      const strato = document.createElement('div');
      strato.className = 'promo';
      strato.innerHTML = `
        <div class="promo__riquadro" role="dialog" aria-modal="true" aria-labelledby="promoTitolo">
          <button class="promo__chiudi" type="button" aria-label="Chiudi">✕</button>
          <div class="promo__testa">
            <p class="eyebrow">${PROMO.eyebrow}</p>
            <p class="promo__titolo" id="promoTitolo">${PROMO.titolo}</p>
            <p class="promo__periodo">${PROMO.periodo}</p>
          </div>
          <ul class="promo__scaglioni">${righe}</ul>
          <div class="promo__azioni">${azioni}</div>
        </div>`;
      document.body.append(strato);

      const riquadro = $('.promo__riquadro', strato);
      const daFocus  = () => $$('a[href], button', riquadro).filter(e => !e.disabled);
      const prima    = document.activeElement;

      const chiudi = () => {
        strato.classList.remove('is-aperto');
        document.body.classList.remove('is-locked');
        removeEventListener('keydown', tasti);
        setTimeout(() => strato.remove(), reduced ? 0 : 450);
        if (prima && prima.focus) prima.focus();
      };

      // Esc chiude, Tab resta dentro al riquadro
      const tasti = e => {
        if (e.key === 'Escape') { chiudi(); return; }
        if (e.key !== 'Tab') return;
        const f = daFocus();
        if (!f.length) return;
        const primo = f[0], ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      };

      $('.promo__chiudi', strato).addEventListener('click', chiudi);
      $$('.promo__azioni a', strato).forEach(a => a.addEventListener('click', chiudi));
      strato.addEventListener('click', e => { if (e.target === strato) chiudi(); });
      addEventListener('keydown', tasti);

      document.body.classList.add('is-locked');
      requestAnimationFrame(() => {
        strato.classList.add('is-aperto');
        $('.promo__chiudi', strato).focus();
      });
    }, ritardo);
  }

  /* ------------------------------------------------------- modulo contatti */
  /* Il bottone "Contattaci" apre un modulo in sovrapposizione invece di
     lanciare il programma di posta, che su molti computer non e' configurato
     e fa perdere il contatto. Il riquadro e' lo stesso del popup promo.
     L'invio passa da /api/contatto, una funzione sul nostro dominio che
     spedisce la mail tramite Brevo: la chiave resta sul server e non compare
     mai nel sorgente della pagina. */
  const bottoniModulo = $$('[data-apri-modulo]');
  if (bottoniModulo.length) {
    let strato = null;

    const campo = (id, etichetta, tipo, segnaposto, extra = '', largo = false) => `
      <div class="campo${largo ? ' campo--largo' : ''}">
        <label for="mod-${id}">${etichetta}</label>
        <input id="mod-${id}" name="${id}" type="${tipo}" placeholder="${segnaposto}" required ${extra}>
      </div>`;

    const apri = () => {
      if (strato) return;
      strato = document.createElement('div');
      strato.className = 'modulo';
      strato.innerHTML = `
        <div class="modulo__riquadro" role="dialog" aria-modal="true" aria-labelledby="modTitolo">
          <button class="modulo__chiudi" type="button" aria-label="Chiudi">&#10005;</button>
          <div class="modulo__testa">
            <p class="modulo__titolo" id="modTitolo">Parliamone<em>.</em></p>
            <p class="modulo__lead">Lasciaci i tuoi dati: ti richiamiamo noi.</p>
          </div>
          <form class="modulo__form" novalidate>
            <div class="modulo__campi">
              ${campo('nome', 'Nome', 'text', 'Mario', 'autocomplete="given-name"')}
              ${campo('cognome', 'Cognome', 'text', 'Rossi', 'autocomplete="family-name"')}
              ${campo('email', 'Email', 'email', 'mario@esempio.it', 'autocomplete="email" spellcheck="false"', true)}
              ${campo('telefono', 'Telefono', 'tel', '333 1234567', 'autocomplete="tel" inputmode="tel"', true)}
              <div class="campo campo--largo">
                <label for="mod-messaggio">Messaggio <span class="campo__facolt">facoltativo</span></label>
                <textarea id="mod-messaggio" name="messaggio" rows="3" maxlength="1500"
                          placeholder="Raccontaci cosa hai in mente"></textarea>
              </div>
            </div>
            <!-- trappola anti-spam: i bot la compilano, le persone non la vedono -->
            <input class="modulo__trappola" type="text" name="azienda" tabindex="-1"
                   aria-hidden="true" autocomplete="off" value="">
            <button class="btn btn--orange modulo__invia" type="submit">
              Invia la richiesta
              <svg class="ico" aria-hidden="true"><use href="#s-arrow"/></svg>
            </button>
            <p class="modulo__msg" role="status" aria-live="polite"></p>
            <p class="modulo__nota">
              Usiamo questi dati solo per risponderti.
              <a href="/privacy">Informativa privacy</a>.
            </p>
          </form>
        </div>`;
      document.body.append(strato);

      const riquadro = $('.modulo__riquadro', strato);
      const form     = $('.modulo__form', strato);
      const msg      = $('.modulo__msg', strato);
      const invia    = $('.modulo__invia', strato);
      const prima    = document.activeElement;
      const daFocus  = () => $$('a[href], button, input, textarea', riquadro)
        .filter(e => !e.disabled && e.type !== 'hidden' && !e.classList.contains('modulo__trappola'));

      const chiudi = () => {
        strato.classList.remove('is-aperto');
        document.body.classList.remove('is-locked');
        removeEventListener('keydown', tasti);
        const vecchio = strato;
        strato = null;
        setTimeout(() => vecchio.remove(), reduced ? 0 : 450);
        if (prima && prima.focus) prima.focus();
      };

      const tasti = e => {
        if (e.key === 'Escape') { chiudi(); return; }
        if (e.key !== 'Tab') return;
        const f = daFocus();
        if (!f.length) return;
        const primo = f[0], ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      };

      $('.modulo__chiudi', strato).addEventListener('click', chiudi);
      strato.addEventListener('click', e => { if (e.target === strato) chiudi(); });
      addEventListener('keydown', tasti);

      const dillo = (testo, stato) => { msg.textContent = testo; msg.dataset.stato = stato || ''; };
      const pulisci = e => { e.target.removeAttribute('aria-invalid'); };
      $$('input, textarea', form).forEach(i => i.addEventListener('input', pulisci));

      form.addEventListener('submit', async e => {
        e.preventDefault();
        const dati = Object.fromEntries(new FormData(form));
        $$('input, textarea', form).forEach(i => i.removeAttribute('aria-invalid'));

        // controlli nostri, con messaggi in chiaro: il browser da' testi
        // generici e in lingua del sistema, non del sito
        const guasto = (campo, testo) => {
          const el = $('#mod-' + campo, form);
          el.setAttribute('aria-invalid', 'true');
          el.focus();
          dillo(testo, 'errore');
          return true;
        };
        if (!dati.nome.trim())    return guasto('nome', 'Manca il nome.');
        if (!dati.cognome.trim()) return guasto('cognome', 'Manca il cognome.');
        if (!$('#mod-email', form).checkValidity() || !dati.email.trim())
          return guasto('email', 'Controlla l\'indirizzo email.');
        if (dati.telefono.replace(/\D/g, '').length < 8)
          return guasto('telefono', 'Controlla il numero di telefono.');

        invia.disabled = true;
        const etichetta = invia.firstChild.textContent;
        invia.firstChild.textContent = 'Invio… ';
        dillo('');

        try {
          const r = await fetch('/api/contatto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              nome: dati.nome,
              cognome: dati.cognome,
              email: dati.email,
              telefono: dati.telefono,
              messaggio: dati.messaggio || '',
              azienda: dati.azienda || '',
              pagina: location.pathname,
            }),
          });
          const esito = await r.json().catch(() => ({}));
          if (!r.ok || esito.ok !== true) throw new Error(esito.errore || 'risposta non valida');
          strato.dataset.fatto = 'true';
          dillo('Ricevuto. Ti ricontattiamo entro un giorno lavorativo.', 'ok');
        } catch (err) {
          dillo(navigator.onLine
            ? 'Invio non riuscito. Scrivici a info@simidea.it e ti rispondiamo subito.'
            : 'Sei offline: il messaggio non è partito. Riprova quando torna la connessione.', 'errore');
          invia.disabled = false;
          invia.firstChild.textContent = etichetta;
        }
      });

      document.body.classList.add('is-locked');
      requestAnimationFrame(() => {
        strato.classList.add('is-aperto');
        $('#mod-nome', strato).focus();
      });
    };

    bottoniModulo.forEach(b => b.addEventListener('click', apri));
  }

  /* ---------------------------------------- iscrizione nel pie' di pagina */
  /* Stesso modulo e stessa lista della landing, e stesso invio: dritto
     all'endpoint pubblico del form Brevo, senza passare da /api, perche' non
     c'e' nessuna chiave da nascondere. Senza JS il form parte lo stesso verso
     l'indirizzo in action, e Brevo risponde con la sua pagina.
     L'iscrizione fatta non viene ricordata fra le pagine: servirebbe una
     chiave in piu' nello storage, e la cookie policy elenca quelle che ci sono. */
  const fnews = $('#fnews');
  if (fnews) {
    const mail      = $('.fnews__input', fnews);
    const consenso  = $('.fnews__consenso input', fnews);
    const invia     = $('.fnews__go', fnews);
    const etichetta = $('span', invia);
    const msg       = $('.fnews__msg', fnews);

    const dillo = (testo, stato) => { msg.textContent = testo; msg.dataset.stato = stato || ''; };
    mail.addEventListener('input', () => mail.removeAttribute('aria-invalid'));

    fnews.addEventListener('submit', async e => {
      e.preventDefault();
      mail.removeAttribute('aria-invalid');

      // controlli nostri, con messaggi in chiaro, come nel modulo contatti
      if (!mail.value.trim() || !mail.checkValidity()) {
        mail.setAttribute('aria-invalid', 'true');
        mail.focus();
        return dillo('Controlla l\'indirizzo email.', 'errore');
      }
      if (!consenso.checked) {
        consenso.focus();
        return dillo('Serve il consenso per poterti scrivere.', 'errore');
      }

      invia.disabled = true;
      const testo = etichetta.textContent;
      etichetta.textContent = 'Invio…';
      dillo('');

      try {
        // Brevo accetta solo application/x-www-form-urlencoded e risponde
        // {"success":true} a prescindere: non conferma che l'indirizzo
        // esista, quindi il controllo vero resta quello qui sopra
        const r = await fetch(fnews.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
          body: new URLSearchParams(new FormData(fnews)).toString(),
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        fnews.dataset.fatto = 'true';
        dillo('Ci sei. Ti abbiamo mandato una mail di benvenuto: se non la vedi, guarda nello spam.', 'ok');
      } catch (err) {
        dillo(navigator.onLine
          ? 'Iscrizione non riuscita. Scrivici a info@simidea.it e ti aggiungiamo noi.'
          : 'Sei offline: riprova quando torna la connessione.', 'errore');
        invia.disabled = false;
        etichetta.textContent = testo;
      }
    });
  }

  /* ----------------------------------------- banner "installa l'app" (telefono) */
  /* Solo su telefono, solo nel browser (dentro la web app non serve) e mai
     nei browser interni di Instagram e Facebook, da cui non si installa.
     Android: Chrome manda beforeinstallprompt quando il sito e' installabile;
     lo teniamo da parte e il bottone apre la finestra vera di installazione.
     Se l'evento non arriva (app gia' installata, browser che non lo supporta)
     il banner non esce. iPhone: nessun browser permette di installare da
     codice, quindi il banner spiega i due tocchi da fare.
     E' una barra fissa in cima, sopra l'header: --barra-app sull'<html> ne
     porta l'altezza, e header e menu mobile scendono di altrettanto. Sta sotto
     a intro, popup e modulo, che la coprono finche' sono aperti.
     ?app=android o ?app=ios lo mostrano comunque, per provarlo da computer. */
  const ua = navigator.userAgent;
  const anteprimaApp = new URLSearchParams(location.search).get('app');
  const suIphone  = anteprimaApp === 'ios' || (!anteprimaApp && /iPhone|iPod/.test(ua));
  const suAndroid = anteprimaApp === 'android' || (!anteprimaApp && /Android/.test(ua) && /Mobile/.test(ua));
  const giaApp    = inWebapp;    // anche nell'anteprima ?webapp
  const inApp     = /Instagram|FBAN|FBAV|FB_IAB/.test(ua);
  let bannerChiuso = false;
  try { bannerChiuso = sessionStorage.getItem('simidea:app-banner') === '1'; } catch {}

  if ((suIphone || suAndroid) && !giaApp && !inApp && (anteprimaApp || !bannerChiuso)) {
    let richiesta = null;      // l'evento beforeinstallprompt di Chrome
    let banner = null;

    const ricorda = () => { try { sessionStorage.setItem('simidea:app-banner', '1'); } catch {} };
    const togli = () => {
      if (!banner) return;
      banner.classList.remove('is-aperto');
      document.documentElement.style.removeProperty('--barra-app');
      const vecchio = banner;
      banner = null;
      setTimeout(() => vecchio.remove(), reduced ? 0 : 500);
    };

    const condividi = `<svg class="appbanner__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>`;

    const mostra = () => {
      if (banner) return;
      banner = document.createElement('aside');
      banner.className = 'appbanner';
      banner.setAttribute('aria-label', "Installa l'app di Simidea");
      banner.dataset.surface = 'dark';
      banner.innerHTML = `
        <img class="appbanner__icona" src="/assets/icone/icona-192.png" alt="" width="48" height="48">
        <div class="appbanner__testo">
          <p class="appbanner__titolo">Simidea sul telefono</p>
          <p class="appbanner__sotto">${suIphone
            ? `Tocca ${condividi} <b>Condividi</b>, poi <b>Aggiungi alla schermata Home</b>.`
            : 'Un tocco dalla schermata Home, a tutto schermo.'}</p>
        </div>
        ${suIphone ? '' : '<button class="appbanner__go" type="button">Installa</button>'}
        <button class="appbanner__chiudi" type="button" aria-label="Non ora">&#10005;</button>`;
      document.body.prepend(banner);     // primo nella pagina, come si vede

      $('.appbanner__chiudi', banner).addEventListener('click', () => { ricorda(); togli(); });
      const go = $('.appbanner__go', banner);
      if (go) go.addEventListener('click', async () => {
        // in anteprima l'evento non c'e': si spiega la strada a mano
        if (!richiesta) {
          $('.appbanner__sotto', banner).innerHTML =
            'Apri il menu <b>⋮</b> del browser e scegli <b>Installa app</b>.';
          go.remove();
          return;
        }
        richiesta.prompt();
        const { outcome } = await richiesta.userChoice;
        richiesta = null;
        if (outcome === 'accepted') { ricorda(); togli(); }
      });

      // l'altezza vera (cambia con la barra di stato e con il testo che va a
      // capo), poi la barra scende e l'header si sposta sotto
      const misura = () => banner && document.documentElement.style
        .setProperty('--barra-app', banner.offsetHeight + 'px');
      // offsetHeight ha gia' fatto calcolare la posizione di partenza, fuori
      // schermo: aggiungendo la classe adesso la discesa si anima, senza
      // dipendere da requestAnimationFrame (fermo nelle schede in secondo piano)
      misura();
      onResize(misura);
      banner.classList.add('is-aperto');
    };

    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();      // niente mini-barra di Chrome: c'e' gia' la nostra
      richiesta = e;
      mostra();
    });
    addEventListener('appinstalled', () => { ricorda(); togli(); });
    // iPhone non manda nessun evento: la barra c'e' da subito
    if (suIphone || anteprimaApp) mostra();
  }

  /* ------------------------------------------ app: dissolvenza tra le pagine */
  /* Al tocco su un link interno la pagina sfuma e solo dopo si naviga; la
     nuova entra in dissolvenza dal CSS. Le ancore della stessa pagina, i
     link esterni, mail, telefono e WhatsApp restano come sono. */
  if (inWebapp) {
    const ESCI = reduced ? 0 : 170;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;   // ancora qui
      e.preventDefault();
      // la voce della pagina in cui si e' gia': si torna in cima, come nelle app
      if (url.pathname === location.pathname) {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        return;
      }
      if (anteprimaWebapp) url.searchParams.set('webapp', '');
      document.documentElement.classList.add('is-uscita');
      setTimeout(() => { location.href = url.href; }, ESCI);
    });
    // tornando indietro la pagina puo' uscire dalla cache gia' sfumata
    addEventListener('pageshow', () => document.documentElement.classList.remove('is-uscita'));
  }

  /* ------------------------------------------------ patti: la luce nella card */
  /* Solo due variabili CSS per card, aggiornate su pointermove e limitate al
     riquadro sotto il cursore. Niente stato da sincronizzare, niente rAF:
     il movimento del puntatore e' gia' il clock. */
  const patti = $('#patti');
  if (patti && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.patto', patti).forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        card.style.setProperty('--pr', Math.round(clamp(r.width * .8, 180, 300)) + 'px');
      }, { passive: true });
    });
  }

  /* ------------------------------------------------ pagina servizi: indice vivo */
  /* La cifra dell'area corrente cambia mentre si scorre: quella che esce sale,
     quella che entra arriva da sotto sfocata e si accende. Il segmento acceso
     del binario segue la voce attiva. Senza JS resta un indice statico e i
     blocchi si leggono comunque: l'effetto e' in aggiunta, non al posto. */
  const indice = $('#srvIndice');
  if (indice) {
    const cifra   = $('.srv__cifra', indice);
    const uscita  = $('.srv__cifra-uscita', indice);
    const entrata = $('.srv__cifra-entrata', indice);
    const salti   = $$('.srv__salto', indice);
    const binario = $('.srv__salti', indice);
    const blocchi = salti.map(b => $('#' + b.dataset.va)).filter(Boolean);

    let attivo = -1;

    const muoviBinario = b => {
      const r = b.getBoundingClientRect();
      const rb = binario.getBoundingClientRect();
      binario.style.setProperty('--rail-top', Math.round(r.top - rb.top + 6) + 'px');
      binario.style.setProperty('--rail-h', Math.round(r.height - 12) + 'px');
    };

    const attiva = i => {
      if (i === attivo || i < 0) return;
      const nuovo = salti[i].querySelector('.srv__salto-num').textContent.trim();
      const vecchio = attivo >= 0 ? salti[attivo].querySelector('.srv__salto-num').textContent.trim() : '';

      if (!reduced && vecchio) {
        uscita.textContent = vecchio;
        entrata.textContent = nuovo;
        cifra.classList.remove('cambia');
        void cifra.offsetWidth;          // forza il reflow: senza, la classe non rianima
        cifra.classList.add('cambia');
      } else {
        entrata.textContent = nuovo;
      }

      salti.forEach((b, k) => k === i
        ? b.setAttribute('aria-current', 'true')
        : b.removeAttribute('aria-current'));
      muoviBinario(salti[i]);
      attivo = i;
    };

    // l'area attiva e' quella il cui blocco taglia la fascia alta della finestra
    const scegli = () => {
      const linea = window.innerHeight * 0.34;
      let scelto = 0;
      blocchi.forEach((b, i) => { if (b.getBoundingClientRect().top <= linea) scelto = i; });
      attiva(scelto);
    };

    salti.forEach((b, i) => b.addEventListener('click', () => {
      blocchi[i].scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    }));

    onScroll(scegli);
    onResize(() => { if (attivo >= 0) muoviBinario(salti[attivo]); });
    scegli();
    attiva(0);
  }

  /* --------------------------------- aree dei servizi a fisarmonica (mobile) */
  /* Sotto i 900px l'indice laterale sparisce e le sei aree diventano un muro
     di testo. Qui i titoli restano a vista e il corpo si apre su richiesta,
     uno per volta. Il bottone lo costruisce il JS: così il desktop resta
     esattamente com'era, senza controlli inerti nel markup, e se il JS non
     parte sul telefono si vede la pagina distesa di prima. */
  const mqFisarmonica = window.matchMedia('(max-width: 900px)');
  const voci = $$('.srv__voce');

  if (voci.length) {
    let montata = false;
    const pezzi = [];                 // stato di ogni voce, per poter smontare

    const altezza = corpo => corpo.scrollHeight;

    const chiudi = pezzo => {
      pezzo.aperto = false;
      pezzo.bottone.setAttribute('aria-expanded', 'false');
      pezzo.voce.classList.remove('is-aperta');
      // da "none" si salterebbe: fisso l'altezza reale e solo dopo vado a zero
      pezzo.corpo.style.maxHeight = altezza(pezzo.corpo) + 'px';
      requestAnimationFrame(() => { pezzo.corpo.style.maxHeight = '0px'; });
    };

    const apri = pezzo => {
      pezzi.forEach(altro => { if (altro !== pezzo && altro.aperto) chiudi(altro); });
      pezzo.aperto = true;
      pezzo.bottone.setAttribute('aria-expanded', 'true');
      pezzo.voce.classList.add('is-aperta');
      pezzo.corpo.style.maxHeight = altezza(pezzo.corpo) + 'px';
    };

    const monta = () => {
      if (montata) return;
      voci.forEach((voce, i) => {
        const capo  = $('.srv__capo', voce);
        const h2    = $('h2', capo);
        const corpo = $('.srv__corpo', voce);
        if (!capo || !h2 || !corpo) return;

        const testo = h2.textContent.trim();
        const idCorpo = (voce.id || 'area-' + i) + '-corpo';
        corpo.id = idCorpo;

        const bottone = document.createElement('button');
        bottone.type = 'button';
        bottone.className = 'srv__tasto';
        bottone.setAttribute('aria-expanded', 'false');
        bottone.setAttribute('aria-controls', idCorpo);
        bottone.innerHTML = '<span>' + testo + '</span><span class="srv__segno" aria-hidden="true"></span>';
        h2.textContent = '';
        h2.appendChild(bottone);

        const pezzo = { voce, capo, h2, corpo, bottone, testo, aperto: false };
        pezzi.push(pezzo);

        bottone.addEventListener('click', () => (pezzo.aperto ? chiudi(pezzo) : apri(pezzo)));
        // tutta la riga del titolo fa da bersaglio, non solo il testo del bottone
        capo.addEventListener('click', e => {
          if (!bottone.contains(e.target)) bottone.click();
        });
        // a transizione finita l'altezza torna automatica: così se il testo
        // cambia (rotazione dello schermo) non resta tagliato
        corpo.addEventListener('transitionend', e => {
          if (e.propertyName === 'max-height' && pezzo.aperto) pezzo.corpo.style.maxHeight = 'none';
        });

        corpo.style.maxHeight = '0px';
      });
      // si parte tutte chiuse: il senso della fisarmonica e' che i sei titoli
      // stiano in una schermata sola
      montata = true;
    };

    const smonta = () => {
      if (!montata) return;
      pezzi.forEach(p => {
        p.h2.textContent = p.testo;
        p.corpo.style.maxHeight = '';
        p.voce.classList.remove('is-aperta');
      });
      pezzi.length = 0;
      montata = false;
    };

    const sincronizza = () => (mqFisarmonica.matches ? monta() : smonta());
    sincronizza();
    mqFisarmonica.addEventListener('change', sincronizza);
    // ruotando il telefono l'altezza del testo cambia: rimisuro l'aperta
    onResize(() => {
      const aperta = pezzi.find(p => p.aperto);
      if (aperta) { aperta.corpo.style.maxHeight = 'none'; }
    });
  }

  /* ------------------------------------------------ carosello recensioni */
  /* La pista scorre davvero (overflow-x + scroll-snap): swipe, trackpad e
     tastiera funzionano senza codice. Frecce e pallini muovono lo stesso
     scroll, non una posizione parallela da tenere sincronizzata. */
  $$('[data-carosello]').forEach(giostra => {
    const pista    = $('.carosello__pista', giostra);
    const puntiBox = $('.carosello__punti', giostra);
    const frecce   = $$('.carosello__freccia', giostra);
    const card     = pista ? $$('.review', pista) : [];
    if (!pista || !card.length) return;

    const stile = () => getComputedStyle(pista);
    const padSx = () => parseFloat(stile().paddingLeft) || 0;
    const passo = () => card.length < 2
      ? card[0].offsetWidth
      : card[1].getBoundingClientRect().left - card[0].getBoundingClientRect().left;
    const contenuto = () => pista.clientWidth - padSx() - (parseFloat(stile().paddingRight) || 0);
    // quante card ci stanno intere: e' il "passo di pagina"
    const visibili = () => clamp(Math.round(contenuto() / passo()), 1, card.length);
    const pagine   = () => Math.ceil(card.length / visibili());
    const paginaOra = () => clamp(Math.round(pista.scrollLeft / (passo() * visibili())), 0, pagine() - 1);

    const vaiA = (p, liscio = true) => {
      const i  = clamp(p * visibili(), 0, card.length - 1);
      const dx = card[i].getBoundingClientRect().left - pista.getBoundingClientRect().left - padSx();
      pista.scrollBy({ left: dx, behavior: liscio && !reduced ? 'smooth' : 'instant' });
    };

    let timer = null, inVista = false, congelato = false;
    const pausa = () => { clearInterval(timer); timer = null; };
    const avvia = () => {
      if (reduced || timer || congelato || !inVista || pagine() < 2) return;
      timer = setInterval(() => vaiA((paginaOra() + 1) % pagine()), 6000);
    };
    // dopo un gesto esplicito il comando resta all'utente: non si riparte
    const congela = () => { congelato = true; pausa(); };

    const disegnaPunti = () => {
      const n = pagine();
      if (puntiBox.children.length !== n) {
        puntiBox.innerHTML = '';
        for (let i = 0; i < n; i++) {
          const b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', `Vai al gruppo ${i + 1} di ${n}`);
          b.addEventListener('click', () => { vaiA(i); congela(); });
          puntiBox.append(b);
        }
      }
      const ora = paginaOra();
      [...puntiBox.children].forEach((b, i) => b.setAttribute('aria-current', i === ora ? 'true' : 'false'));
      giostra.classList.toggle('carosello--unico', n < 2);
    };

    frecce.forEach(f => f.addEventListener('click', () => {
      const n = pagine();
      vaiA((paginaOra() + Number(f.dataset.dir) + n) % n);
      congela();
    }));

    let attesa = false;
    pista.addEventListener('scroll', () => {
      if (attesa) return;
      attesa = true;
      requestAnimationFrame(() => { disegnaPunti(); attesa = false; });
    }, { passive: true });

    ['pointerdown', 'wheel', 'touchstart'].forEach(e =>
      pista.addEventListener(e, congela, { passive: true, once: true }));

    giostra.addEventListener('mouseenter', pausa);
    giostra.addEventListener('mouseleave', avvia);
    giostra.addEventListener('focusin', pausa);
    giostra.addEventListener('focusout', avvia);
    document.addEventListener('visibilitychange', () => document.hidden ? pausa() : avvia());

    new IntersectionObserver(es => {
      inVista = es[0].isIntersecting;
      inVista ? avvia() : pausa();
    }, { threshold: 0.25 }).observe(giostra);

    onResize(() => { disegnaPunti(); vaiA(paginaOra(), false); });
    disegnaPunti();
  });

  /* ------------------------------------------------------ buoni regalo */
  /* Il buono finto nella sezione mostra a turno i tagli in vendita su SumUp;
     passando su un importo si ferma su quello. */
  const buonoOut = $('#buonoImporto');
  const tagli = $$('.regalo__tagli li').filter(li => /\d/.test(li.textContent));
  if (buonoOut && tagli.length) {
    let i = tagli.findIndex(li => li.textContent.startsWith(buonoOut.textContent));
    let timer = null;
    const mostra = j => {
      i = j;
      buonoOut.textContent = tagli[j].textContent.replace(/\D/g, '');
      tagli.forEach((li, k) => li.classList.toggle('is-on', k === j));
    };
    const pausa = () => { clearInterval(timer); timer = null; };
    const avvia = () => {
      if (reduced || timer) return;
      timer = setInterval(() => mostra((i + 1) % tagli.length), 2200);
    };
    tagli.forEach((li, j) => li.addEventListener('mouseenter', () => { pausa(); mostra(j); }));
    $('.regalo__tagli').addEventListener('mouseleave', avvia);
    mostra(Math.max(i, 0));
    new IntersectionObserver(es => (es[0].isIntersecting ? avvia() : pausa()),
      { threshold: 0.3 }).observe($('.regalo'));
  }

  /* ------------------------------------- galleria nella scheda progetto */
  /* Piu' foto per lo stesso lavoro (pagina progetti). Scorrono da sole ogni
     3,5 secondi finche' la scheda e' in vista; al primo gesto dell'utente
     (swipe, freccia, pallino) il comando passa a lui e non ripartono. */
  $$('[data-galleria]').forEach(gal => {
    const pista = $('.galleria__pista', gal);
    const foto  = pista ? $$('img', pista) : [];
    const punti = $('.galleria__punti', gal);
    if (foto.length < 2) return;

    const ora = () => clamp(Math.round(pista.scrollLeft / pista.clientWidth), 0, foto.length - 1);
    const vaiA = (i, liscio = true) => pista.scrollTo({
      left: i * pista.clientWidth,
      behavior: liscio && !reduced ? 'smooth' : 'instant',
    });

    let timer = null, inVista = false, congelato = false;
    const pausa = () => { clearInterval(timer); timer = null; };
    const avvia = () => {
      if (reduced || timer || congelato || !inVista) return;
      timer = setInterval(() => vaiA((ora() + 1) % foto.length), 3500);
    };
    const congela = () => { congelato = true; pausa(); };

    const bottoni = foto.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Foto ${i + 1} di ${foto.length}`);
      b.addEventListener('click', () => { vaiA(i); congela(); });
      punti.append(b);
      return b;
    });
    const segna = () => {
      const i = ora();
      bottoni.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    };

    $$('.galleria__freccia', gal).forEach(f => f.addEventListener('click', () => {
      vaiA((ora() + Number(f.dataset.dir) + foto.length) % foto.length);
      congela();
    }));

    let attesa = false;
    pista.addEventListener('scroll', () => {
      if (attesa) return;
      attesa = true;
      requestAnimationFrame(() => { segna(); attesa = false; });
    }, { passive: true });
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(e =>
      pista.addEventListener(e, congela, { passive: true, once: true }));

    gal.addEventListener('mouseenter', pausa);
    gal.addEventListener('mouseleave', avvia);
    document.addEventListener('visibilitychange', () => document.hidden ? pausa() : avvia());
    new IntersectionObserver(es => {
      inVista = es[0].isIntersecting;
      inVista ? avvia() : pausa();
    }, { threshold: 0.5 }).observe(gal);

    onResize(() => vaiA(ora(), false));
    segna();
  });

  /* ------------------------------------------------- funziona offline */
  /* sw.js salva pagine e file man mano (vedi le note li' dentro). Dentro
     l'app gli chiediamo anche di scaricare subito tutte le foto, cosi' il
     portfolio si sfoglia anche in aereo. Nessun dato personale: solo copie
     dei file del sito, elencate nella cookie policy. */
  if ('serviceWorker' in navigator) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)
        .then(reg => { if (inWebapp && reg.active) reg.active.postMessage('scarica-tutto'); })
        .catch(() => {});
    });
  }

  /* nell'app, un avviso discreto quando manca la rete */
  if (inWebapp) {
    const avviso = document.createElement('p');
    avviso.className = 'offline-avviso';
    avviso.setAttribute('role', 'status');
    avviso.textContent = 'Sei offline · stai vedendo le pagine salvate';
    document.body.append(avviso);
    const segna = () => avviso.classList.toggle('is-visibile', !navigator.onLine);
    addEventListener('online', segna);
    addEventListener('offline', segna);
    segna();
  }

  function onScroll(fn) {
    let ticking = false;
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { fn(); ticking = false; });
    };
    window.addEventListener('scroll', handler, { passive: true });
  }

  function onResize(fn) {
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(fn, 140);
    }, { passive: true });
  }
})();
