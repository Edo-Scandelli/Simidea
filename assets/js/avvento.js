/* ==========================================================================
   SIMIDEA — calendario dell'avvento (avvento.html)
   --------------------------------------------------------------------------
   Nessun server: le 24 caselle sono tutte qui sotto, e il telefono apre
   solo quelle arrivate secondo la sua data. Niente viene salvato nel
   browser: le caselle passate sono sempre aperte, quella di oggi si apre
   col tocco, le future restano chiuse.

   Gli sconti si leggono SOLO nel loro giorno: dopo, la casella dice che era
   valido quel giorno e il codice non compare piu'. Chi sposta la data del
   telefono puo' sbirciare, ma il codice lo controlla Simone quando lo usa.

   PROVARLO: solo in locale (localhost) ?giorno=12 fa finta che sia il 12
   dicembre, ?giorno=0 prima dell'inizio, ?giorno=25 a calendario finito.
   ========================================================================== */
(() => {
  'use strict';

  const ANNO = 2026;
  const WHATSAPP = 'https://wa.me/393890466368?text=';

  /* --------------------------------------------------------- le caselle */
  /* tipo: sfondo | consiglio | checklist | sconto
     SFONDI: quando arrivano i file da Simone, metterli in assets/avvento/
     (sfondo-NN-telefono.jpg, sfondo-NN-computer.jpg, e sfondo-NN-anteprima.jpg
     = il telefono rimpicciolito a 640px) e scrivere pronto: true e formati
     (['telefono'] o ['telefono', 'computer']). Finche' e' false la casella
     mostra l'anteprima disegnata e "in arrivo".
     SCONTI: regole DA CONFERMARE con Simone (su cosa, fino a quando, se
     cumulabili). Il testo comune e' in REGOLE_SCONTO. */
  const REGOLE_SCONTO = 'Valido su tutti i servizi Simidea, per lavori confermati entro il 31 gennaio 2027. Non cumulabile con altre promozioni.';

  const CASELLE = {
    1:  { tipo: 'sfondo', titolo: 'Il primo sfondo', testo: 'Quadretti arancioni, come una tovaglia delle feste. Per lo schermo del telefono.', pronto: true, formati: ['telefono'] },
    2:  { tipo: 'consiglio', titolo: 'Il test del bianco e nero',
          testo: 'Prova il tuo logo in un solo colore: nero su bianco. Se non si riconosce più, il problema non è il colore. Un buon marchio regge anche senza.' },
    3:  { tipo: 'consiglio', titolo: 'Rimpiccioliscilo',
          testo: "Stampa il logo grande un centimetro, come un'icona sul telefono o un timbro. Se i dettagli si impastano, ti serve anche una versione semplificata." },
    4:  { tipo: 'sfondo', titolo: 'Sfondo n. 2', testo: 'Righe arancioni e bianche, come una carta da regalo. Per lo schermo del telefono.', pronto: true, formati: ['telefono'] },
    5:  { tipo: 'sconto', percento: 10, codice: 'AVVENTO10' },
    6:  { tipo: 'consiglio', titolo: 'Due caratteri bastano',
          testo: 'Uno per i titoli, uno per i testi. Il terzo quasi sempre aggiunge confusione, non personalità.' },
    7:  { tipo: 'sfondo', titolo: 'Sfondo n. 3', testo: 'Una pioggia di fiocchi, quelli da pacchetto. Per lo schermo del telefono.', pronto: true, formati: ['telefono'] },
    8:  { tipo: 'consiglio', titolo: 'I colori hanno un numero',
          testo: 'Annota i codici esatti dei tuoi colori, HEX per lo schermo e CMYK per la stampa, e usa sempre quelli. "Arancione" non è un colore: #FF9900 sì.' },
    9:  { tipo: 'sfondo', titolo: 'Sfondo n. 4', testo: 'Neve, stelle e qualche lampadina accesa. Per lo schermo del telefono.', pronto: true, formati: ['telefono'] },
    10: { tipo: 'sconto', percento: 15, codice: 'AVVENTO15' },
    11: { tipo: 'consiglio', titolo: 'Le foto parlano prima di te',
          testo: 'Meglio dieci foto coerenti, con la stessa luce e lo stesso tono, che cento belle e diverse. Il profilo è una vetrina, non un archivio.' },
    12: { tipo: 'checklist', larga: true, titolo: 'Il tuo brand è pronto per il 2027?',
          testo: 'Dodici domande. Spunta quelle a cui rispondi sì.' },
    13: { tipo: 'sfondo', titolo: 'Sfondo n. 5', testo: 'Un nastro arancione, come un pacco ancora da aprire. Per lo schermo del computer.', pronto: true, formati: ['computer'] },
    14: { tipo: 'consiglio', titolo: 'Lo spazio vuoto lavora',
          testo: 'Il bianco non è spazio sprecato: è quello che fa respirare il messaggio. Se una grafica sembra piena, prima di aggiungere prova a togliere.' },
    15: { tipo: 'sconto', percento: 20, codice: 'AVVENTO20' },
    16: { tipo: 'sfondo', titolo: 'Sfondo n. 6', testo: 'Due lampadine accese sul nero: accendi le tue idee. Per lo schermo del computer.', pronto: true, formati: ['computer'] },
    17: { tipo: 'consiglio', titolo: 'Una cosa alla volta',
          testo: 'Volantino, post, insegna: una sola cosa da dire, detta bene. Chi guarda ti concede tre secondi, non trenta.' },
    18: { tipo: 'consiglio', titolo: 'Uguale ovunque',
          testo: 'Biglietto da visita, Instagram, vetrina, fattura: stesso logo, stessi colori, stesso tono. Un marchio si costruisce ripetendolo.' },
    19: { tipo: 'sfondo', titolo: 'Sfondo n. 7', testo: 'Dal bianco all\'arancione, con Dream. Create. Inspire. Per lo schermo del computer.', pronto: true, formati: ['computer'] },
    20: { tipo: 'sconto', percento: 25, codice: 'AVVENTO25' },
    21: { tipo: 'consiglio', titolo: 'Il nome deve leggersi',
          testo: "Prima di innamorarti di un carattere elaborato, scrivi il nome della tua attività e fallo leggere a qualcuno da tre metri. Se esita, cambia carattere." },
    22: { tipo: 'sfondo', titolo: "L'ultimo sfondo", testo: 'Due riquadri, work e personal, per mettere ordine sulla scrivania. Per lo schermo del computer.', pronto: true, formati: ['computer'] },
    23: { tipo: 'consiglio', titolo: 'Rinfresca, non stravolgere',
          testo: "Un marchio che funziona si aggiorna con piccoli ritocchi. Rifarlo da zero fa perdere quello che la gente aveva imparato a riconoscere." },
    24: { tipo: 'sconto', percento: 30, codice: 'AVVENTO30', grande: true },
  };

  const CHECKLIST = [
    'Il logo esiste in versione orizzontale, verticale e solo simbolo',
    'Hai il logo in vettoriale (SVG, PDF o AI), non solo in JPG',
    'Il logo funziona anche in un solo colore',
    'I colori del brand hanno i codici scritti (HEX e CMYK)',
    'Usi sempre gli stessi due caratteri',
    'Instagram, sito e biglietti da visita si somigliano',
    'La foto profilo si legge anche piccolissima',
    'Hai foto tue, non solo immagini prese dal web',
    'Sai dire in una frase cosa fai e per chi',
    'Il tuo sito si legge bene dal telefono',
    'Orari, indirizzo e contatti sono uguali ovunque',
    'Hai una cartella con tutti i file del brand, pronta da passare a chi stampa',
  ];

  /* ordine delle caselle sulla griglia: mescolato come nei calendari veri.
     Il 24 e' la casella grande. */
  const ORDINE = [7, 15, 2, 19, 11, 24, 4, 22, 9, 13, 1, 17, 6, 20, 3, 10, 14, 8, 23, 5, 12, 18, 16, 21];

  /* ----------------------------------------------------------- che giorno */
  const qs = new URLSearchParams(location.search);
  const locale = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  let oggi;   // 0 = prima dell'inizio, 1..24 = dicembre, 25 = finito
  if (locale && qs.has('giorno')) {
    oggi = Math.max(0, Math.min(25, parseInt(qs.get('giorno'), 10) || 0));
  } else {
    const d = new Date();
    if (d.getFullYear() < ANNO || (d.getFullYear() === ANNO && d.getMonth() < 11)) oggi = 0;
    else if (d.getFullYear() === ANNO && d.getMonth() === 11 && d.getDate() <= 24) oggi = d.getDate();
    else oggi = 25;
  }
  const quandoApre = n => `${n === 1 ? '1°' : n} dicembre`;

  /* --------------------------------------------------------------- icone */
  const ICO = {
    sfondo:    '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="m6 16 4-4 3 3 2-2 3 3"/><circle cx="14.5" cy="7.5" r="1.3"/>',
    consiglio: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
    checklist: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5H16M14.5 15.5H16"/>',
    sconto:    '<path d="M3.5 12.6V5.5a2 2 0 0 1 2-2h7.1l8 8a2 2 0 0 1 0 2.8l-7 7a2 2 0 0 1-2.8 0Z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
    lucchetto: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  };
  const ico = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  const NOME_TIPO = { sfondo: 'Sfondo', consiglio: 'Consiglio', checklist: 'Checklist', sconto: 'Sconto' };
  const etichetta = c => c.tipo === 'sconto' ? `−${c.percento}%` : NOME_TIPO[c.tipo];

  /* ---------------------------------------------------------- la griglia */
  const griglia = document.getElementById('avGriglia');
  const stato = document.getElementById('avStato');
  if (!griglia) return;

  griglia.innerHTML = ORDINE.map(n => {
    const c = CASELLE[n];
    const s = n < oggi ? 'aperta' : n === oggi ? 'oggi' : 'chiusa';
    const descr = s === 'chiusa' ? `Casella ${n}, si apre il ${quandoApre(n)}`
      : s === 'oggi' ? `Casella ${n}, quella di oggi: aprila`
      : `Casella ${n}: ${etichetta(c)}`;
    return `
      <li class="casella casella--${s}${c.grande ? ' casella--grande' : ''}${c.larga ? ' casella--larga' : ''}" data-n="${n}">
        <button type="button" class="casella__btn" aria-label="${descr}">
          <span class="casella__dentro" aria-hidden="true">
            ${ico(c.tipo, 'casella__ico')}
            <span class="casella__tipo">${etichetta(c)}</span>
          </span>
          <span class="casella__anta" aria-hidden="true">
            <span class="casella__num">${n}</span>
            ${s === 'chiusa' ? ico('lucchetto', 'casella__lucchetto') : ''}
            ${s === 'oggi' ? '<span class="casella__oggi">Oggi</span>' : ''}
          </span>
        </button>
      </li>`;
  }).join('');

  /* la riga sopra la griglia */
  if (stato) {
    if (oggi === 0) {
      const mancano = Math.max(1, Math.ceil((new Date(ANNO, 11, 1) - new Date()) / 864e5));
      stato.innerHTML = locale && qs.has('giorno')
        ? 'Il calendario si apre il <b>1° dicembre</b>.'
        : `Il calendario si apre il <b>1° dicembre</b>: ${mancano === 1 ? 'manca un giorno' : `mancano ${mancano} giorni`}.`;
    } else if (oggi === 25) {
      stato.innerHTML = "Il calendario è finito: sfondi, consigli e checklist restano qui. <b>Ci vediamo l'anno prossimo.</b>";
    } else {
      stato.innerHTML = `Oggi è il <b>${quandoApre(oggi)}</b>: la casella <b>${oggi}</b> ti aspetta.`;
    }
  }

  /* ----------------------------------------------------------- il riquadro */
  const dialogo = document.getElementById('avDialogo');
  const corpo = document.getElementById('avCorpo');
  const avviso = document.getElementById('avAvviso');

  const copia = async (testo, btn) => {
    try { await navigator.clipboard.writeText(testo); }
    catch {
      const t = document.createElement('textarea');
      t.value = testo; document.body.append(t); t.select();
      try { document.execCommand('copy'); } catch {}
      t.remove();
    }
    const prima = btn.textContent;
    btn.textContent = 'Copiato ✓';
    setTimeout(() => { btn.textContent = prima; }, 1800);
  };

  const anteprimaSfondo = (n, c) => c.pronto ? (c.formati || []).includes('telefono') ? `
    <div class="av-sfondo av-sfondo--vero" aria-hidden="true">
      <div class="av-sfondo__tel"><img class="av-sfondo__img" src="assets/avvento/sfondo-${String(n).padStart(2, '0')}-anteprima.jpg" alt=""></div>
    </div>` : `
    <div class="av-sfondo av-sfondo--vero av-sfondo--pc" aria-hidden="true">
      <div class="av-sfondo__pc"><img class="av-sfondo__img" src="assets/avvento/sfondo-${String(n).padStart(2, '0')}-anteprima.jpg" alt=""></div>
    </div>` : `
    <div class="av-sfondo" aria-hidden="true">
      <div class="av-sfondo__pc"><div class="av-sfondo__img" style="--n:${n}"><span>${n}</span></div></div>
      <div class="av-sfondo__tel"><div class="av-sfondo__img" style="--n:${n}"><span>${n}</span></div></div>
    </div>`;

  function contenuto(n) {
    const c = CASELLE[n];
    const testa = (eyebrow, titolo) => `
      <p class="eyebrow">${eyebrow}</p>
      <h2 class="av-dialogo__titolo" id="avTitolo">${titolo}</h2>`;

    if (c.tipo === 'sfondo') {
      const pz = String(n).padStart(2, '0');
      const formati = c.formati || ['telefono', 'computer'];
      const azioni = c.pronto ? formati.map((f, i) => `
        <a class="btn ${i ? 'btn--ghost' : 'btn--orange'}" href="assets/avvento/sfondo-${pz}-${f}.jpg" download="simidea-sfondo-${pz}-${f}.jpg">${formati.length > 1 ? 'Per il ' + f : 'Scarica lo sfondo'}</a>`).join('')
        : '<p class="av-nota">Lo sfondo arriva a breve: ricontrolla più tardi.</p>';
      return testa(`Casella ${n} · Sfondo`, c.titolo) + anteprimaSfondo(n, c) + `
        <p class="av-dialogo__testo">${c.testo}</p>
        <div class="av-dialogo__azioni">${azioni}</div>
        ${!c.pronto ? '' : formati.includes('telefono')
          ? '<p class="av-nota">Dal telefono: tieni premuta l\'immagine scaricata e scegli "Usa come sfondo".</p>'
          : '<p class="av-nota">Dal computer: apri l\'immagine scaricata e impostala come sfondo della scrivania.</p>'}`;
    }

    if (c.tipo === 'consiglio') {
      return testa(`Casella ${n} · Consiglio`, c.titolo) + `
        <p class="av-dialogo__testo av-dialogo__testo--grande">${c.testo}</p>
        <p class="av-firma">— Simone</p>`;
    }

    if (c.tipo === 'checklist') {
      const voci = CHECKLIST.map((v, i) => `
        <li><label><input type="checkbox" data-voce="${i}"><span>${v}</span></label></li>`).join('');
      return testa(`Casella ${n} · Checklist`, c.titolo) + `
        <p class="av-dialogo__testo">${c.testo}</p>
        <ul class="av-check">${voci}</ul>
        <p class="av-check__esito" id="avEsito" aria-live="polite"></p>
        <div class="av-dialogo__azioni">
          <a class="btn btn--orange" href="#contatti" data-chiudi>Ti manca qualcosa? Parliamone</a>
        </div>`;
    }

    // sconto
    if (n === oggi) {
      const msg = encodeURIComponent(`Ciao Simone! Ho trovato il codice ${c.codice} nel calendario dell'avvento.`);
      return `
        <p class="eyebrow">Casella ${n} · Sconto, solo oggi</p>
        <p class="av-sconto" id="avTitolo">−${c.percento}<small>%</small></p>
        <div class="av-codice">
          <code>${c.codice}</code>
          <button class="av-codice__copia" type="button" data-copia="${c.codice}">Copia</button>
        </div>
        <p class="av-dialogo__testo">
          Il codice si prende solo oggi, ${quandoApre(n)}. Per usarlo scrivilo a Simone,
          su WhatsApp o nel modulo contatti.
        </p>
        <div class="av-dialogo__azioni">
          <a class="btn btn--orange" href="${WHATSAPP}${msg}" target="_blank" rel="noopener">Usalo su WhatsApp</a>
          <a class="btn btn--ghost" href="#contatti" data-chiudi>Modulo contatti</a>
        </div>
        <p class="av-nota">${REGOLE_SCONTO}</p>`;
    }
    return `
      <p class="eyebrow">Casella ${n} · Sconto</p>
      <p class="av-sconto av-sconto--spento" id="avTitolo">−${c.percento}<small>%</small></p>
      <p class="av-dialogo__testo">
        Questo sconto si poteva prendere solo il ${quandoApre(n)}.
        ${oggi <= 24 ? 'Torna ogni giorno: i prossimi crescono fino al 30% della vigilia.' : "L'anno prossimo si ricomincia."}
      </p>`;
  }

  let ultimo = null;
  function apri(n) {
    corpo.innerHTML = contenuto(n);
    dialogo.dataset.tipo = CASELLE[n].tipo;
    corpo.querySelectorAll('[data-copia]').forEach(b => b.addEventListener('click', () => copia(b.dataset.copia, b)));
    corpo.querySelectorAll('[data-chiudi]').forEach(a => a.addEventListener('click', () => dialogo.close()));
    const esito = corpo.querySelector('#avEsito');
    if (esito) {
      const conta = () => {
        const si = corpo.querySelectorAll('.av-check input:checked').length;
        const tot = CHECKLIST.length;
        esito.textContent = si === 0 ? ''
          : si === tot ? `${si} su ${tot}: il tuo brand è pronto. Complimenti!`
          : si >= 9 ? `${si} su ${tot}: ci sei quasi.`
          : si >= 5 ? `${si} su ${tot}: buone basi, qualcosa da sistemare.`
          : `${si} su ${tot}: c'è un bel po' di lavoro, ma si fa.`;
      };
      corpo.querySelectorAll('.av-check input').forEach(i => i.addEventListener('change', conta));
    }
    document.body.classList.add('is-locked');
    // il riquadro sta nel "livello superiore" del browser, sopra a tutto:
    // il cursore personalizzato del sito ci va dentro, se no sparisce sotto
    if (cursore) dialogo.append(cursore);
    dialogo.showModal();
    dialogo.scrollTop = 0;
  }
  const cursore = document.getElementById('cursor');
  dialogo.addEventListener('close', () => {
    document.body.classList.remove('is-locked');
    if (cursore) document.body.append(cursore);
    if (ultimo) ultimo.focus();
  });
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  document.getElementById('avChiudi').addEventListener('click', () => dialogo.close());

  let timerAvviso;
  const dimmi = testo => {
    avviso.textContent = testo;
    avviso.classList.add('is-visibile');
    clearTimeout(timerAvviso);
    timerAvviso = setTimeout(() => avviso.classList.remove('is-visibile'), 2400);
  };

  const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  griglia.addEventListener('click', e => {
    const li = e.target.closest('.casella');
    if (!li) return;
    const n = +li.dataset.n;
    ultimo = li.querySelector('.casella__btn');
    if (li.classList.contains('casella--chiusa')) {
      li.classList.remove('is-scuoti'); void li.offsetWidth; li.classList.add('is-scuoti');
      return dimmi(oggi === 0 ? 'Il calendario si apre il 1° dicembre.' : `Pazienza: questa si apre il ${quandoApre(n)}.`);
    }
    if (li.classList.contains('casella--oggi') && !li.classList.contains('is-aperta')) {
      // l'anta si apre, poi il regalo
      li.classList.add('is-aperta');
      ultimo.setAttribute('aria-label', `Casella ${n}: ${etichetta(CASELLE[n])}`);
      return setTimeout(() => apri(n), ridotto ? 0 : 650);
    }
    apri(n);
  });

  /* dal link del popup in home (/avvento#oggi) la casella di oggi viene in vista */
  if (location.hash === '#oggi' && oggi >= 1 && oggi <= 24) {
    const li = griglia.querySelector(`[data-n="${oggi}"]`);
    setTimeout(() => li.scrollIntoView({ block: 'center', behavior: ridotto ? 'auto' : 'smooth' }), 400);
  }
})();
