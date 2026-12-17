(function () {
  setTimeout(() => {
    const PF = window.PromptFit;
    const list = document.getElementById('checks');
    let failures = 0;
    function check(label, run) {
      const item = document.createElement('li');
      try { run(); item.textContent = `✓ ${label}`; item.className = 'pass'; }
      catch (err) { failures++; item.textContent = `✗ ${label}: ${err.message}`; item.className = 'fail'; }
      list.appendChild(item);
    }
    function expect(value, message) { if (!value) throw new Error(message); }
    check('Moduli caricati', () => expect(PF && PF.__content && PF.estimator && PF.widget, 'caricamento incompleto'));
    check('Quattro risposte riconosciute', () => {
      const turns = PF.chatgptAdapter.listTurns(document).filter((turn) => turn.role === 'assistant');
      expect(turns.length === 4, `riconosciute ${turns.length}`);
    });
    check('Modello letto dal compositore senza i selettori precedenti', () => {
      const info = PF.chatgptAdapter.getSelectedModel(document);
      expect(info && info.slug === 'gpt-6.1-sol' && info.effort === 'Massimo', 'nome o modalità non letti');
    });
    check('La selezione corrente non identifica le risposte storiche', () => {
      const turn = document.querySelector('[data-testid="conversation-turn-3"]');
      expect(PF.chatgptAdapter.getModelSlug(turn, document) === null, 'modello corrente attribuito allo storico');
    });
    check('Nome del modello e profilo di stima rimangono distinti', () => {
      const est = PF.estimator.estimate({ id: 'verify-model', modelSlug: 'gpt-6.1-sol', visibleOutputTokens: 20 }, { samples: 30 });
      const html = PF.widget.popoverHTML(est, { modelSlug: 'gpt-6.1-sol', modelLabel: 'GPT-6.1 Sol', modelSource: 'selection-at-submit' });
      expect(html.includes('GPT-6.1 Sol') && html.includes('Profilo di stima'), 'identità e profilo non separati');
    });
    check('Metodo principale senza estensioni sperimentali', () => {
      expect(PF.estimator.METHOD.inputScope === 'visible-output-count', 'ambito non dichiarato');
      expect(!PF.experimentalEstimator, 'esperimento caricato dal manifest');
    });
    check('Sol 6.1 ha un profilo ufficiale e produce una stima', () => {
      const est = PF.estimator.estimate({ modelSlug: 'gpt-6.1-sol', visibleOutputTokens: 20 });
      expect(est.status === 'available' && !est.model.isReference && est.energyWh.central > 0, 'profilo non usato');
    });
    check('Il modello assente dal catalogo riceve un riferimento dichiarato', () => {
      const est = PF.estimator.estimate({ modelSlug: 'gpt-99-sol', visibleOutputTokens: 20 });
      expect(est.status === 'available' && est.model.isReference, 'riferimento assente');
      expect(PF.widget.popoverHTML(est, {}).includes('Stima di riferimento'), 'indicazione assente');
    });
    check('Indicatori su entrambi i layout', () => {
      expect(document.querySelectorAll('#legacy [data-promptfit]').length === 2, 'layout precedente');
      expect(document.querySelectorAll('#virtual [data-promptfit]').length === 2, 'layout virtualizzato');
    });
    check('Scansioni ripetute senza duplicati o modifiche al testo', () => {
      const adapter = PF.chatgptAdapter;
      const turns = adapter.listTurns(document);
      const before = turns.map((turn) => adapter.getText(turn.el));
      for (let i = 0; i < 3; i++) PF.__content.scan();
      expect(document.querySelectorAll('[data-promptfit]').length === 4, 'numero indicatori errato');
      expect(JSON.stringify(before) === JSON.stringify(turns.map((turn) => adapter.getText(turn.el))), 'testo cambiato');
    });
    check('Dettagli energetici e idrici separati', () => {
      const buttons = document.querySelector('[data-promptfit]').shadowRoot;
      buttons.querySelector('.e').click();
      let pop = document.querySelector('[data-promptfit-popover]');
      expect(pop && pop.getAttribute('data-pf-metric') === 'energy', 'pannello energia assente');
      expect(pop.shadowRoot.textContent.includes('Wh') && !pop.shadowRoot.textContent.includes('mL'), 'contenuto energia errato');
      buttons.querySelector('.w').click();
      pop = document.querySelector('[data-promptfit-popover]');
      expect(pop && pop.getAttribute('data-pf-metric') === 'water', 'passaggio al pannello acqua non riuscito');
      expect(pop.shadowRoot.textContent.includes('mL') && !pop.shadowRoot.textContent.includes('Wh'), 'contenuto acqua errato');
      expect(document.querySelectorAll('[data-promptfit-popover]').length === 1, 'pannelli duplicati');
      PF.widget.closePopover();
    });
    check('Diagnostica senza testo delle risposte', () => {
      expect(!JSON.stringify(PF.diagnostics.snapshot()).includes('RISPOSTA_SINTETICA'), 'il report contiene testo');
    });
    check('Indicatori sulla stessa riga dei comandi nativi', () => {
      const bar = document.querySelector('#legacy .actions');
      PF.__content.scan();
      const host = bar.querySelector(':scope > [data-promptfit]');
      expect(host && bar.lastElementChild === host, 'icone non collocate dopo i comandi');
      expect(PF.widget.measureVisibility(host).rendered, 'icone non visibili');
      expect(host.shadowRoot.querySelectorAll('.value').length === 2, 'valori numerici assenti');
    });
    check('Ripristino dei contenitori che hanno perso il contenuto', () => {
      const host = document.querySelector('[data-promptfit]');
      const copy = host.cloneNode(true);
      host.replaceWith(copy);
      PF.__content.scan();
      expect(!copy.isConnected, 'contenitore vuoto non sostituito');
      expect(document.querySelectorAll('[data-promptfit]').length === 4, 'indicatori duplicati');
    });
    check('La diagnostica misura il layout degli indicatori', () => {
      const summary = PF.widget.visibilitySummary(document);
      expect(summary.widgetsRendered === 4 && summary.widgetsEmpty === 0, 'visibilità non confermata');
    });
    check('Le icone appartengono alla barra dell\'assistente, fuori dai controlli utente nascosti', () => {
      const bar = document.querySelector('[data-verify-assistant-actions]');
      const turn = PF.chatgptAdapter.listTurns(document).find((value) => value.actionBar === bar);
      expect(turn && turn.role === 'assistant', 'risposta non riconosciuta');
      expect(PF.chatgptAdapter.getActionBar(turn.el) === bar, 'barra diversa da quella riconosciuta');
      expect(bar.querySelector(':scope > [data-promptfit]'), 'icone assenti dalla barra assistente');
      expect(!document.querySelector('[class~="group/user-message"] [data-promptfit]'), 'indicatore nei controlli utente');
    });
    check('Il testo della domanda non entra nei token della risposta', () => {
      const bar = document.querySelector('[data-verify-assistant-actions]');
      const turn = PF.chatgptAdapter.listTurns(document).find((value) => value.actionBar === bar);
      expect(!PF.chatgptAdapter.getText(turn.el).includes('MESSAGGIO_UTENTE_DI_PROVA'), 'domanda inclusa nella risposta');
    });
    document.getElementById('outcome').textContent = failures
      ? `${failures} controlli non superati` : 'Tutti i controlli locali superati';
  }, 1400);
})();
