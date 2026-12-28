(function () {
  'use strict';

  var ANO = 2026, MES = 11; // dezembro (0 = janeiro)
  var DOMINGOS_ADVENTO = [new Date(2026, 10, 29), new Date(2026, 11, 6), new Date(2026, 11, 13), new Date(2026, 11, 20)];
  var SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var SEMANA_CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  var CHAVE = 'desafio-lucas-2026';

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Armazenamento (só neste aparelho) ---------- */
  function carregar() {
    try {
      var s = JSON.parse(localStorage.getItem(CHAVE));
      if (s && typeof s === 'object') return { lidos: s.lidos || {}, notas: s.notas || {}, fonte: s.fonte || 21, festaVista: !!s.festaVista };
    } catch (e) { /* sem armazenamento: segue em memória */ }
    return { lidos: {}, notas: {}, fonte: 21, festaVista: false };
  }
  var estado = carregar();
  function gravar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch (e) { return false; }
  }

  /* ---------- Datas ---------- */
  function hojeNoDesafio() {
    var h = new Date();
    if (h.getFullYear() < ANO || (h.getFullYear() === ANO && h.getMonth() < MES)) return 0; // ainda não começou
    if (h.getFullYear() === ANO && h.getMonth() === MES && h.getDate() <= 24) return h.getDate();
    return 25; // já terminou
  }
  var HOJE = hojeNoDesafio();
  function diasParaComecar() {
    var h = new Date(); h.setHours(0, 0, 0, 0);
    return Math.round((new Date(ANO, MES, 1) - h) / 86400000);
  }

  var sel = HOJE >= 1 && HOJE <= 24 ? HOJE : 1;

  /* ---------- Progresso e velas ---------- */
  function totalLidos() { var n = 0; for (var i = 1; i <= 24; i++) if (estado.lidos[i]) n++; return n; }
  function sequencia() {
    if (HOJE < 1) return 0;
    var d = Math.min(HOJE, 24);
    if (!estado.lidos[d] && HOJE <= 24) d--; // hoje ainda pode ser lido
    var n = 0;
    while (d >= 1 && estado.lidos[d]) { n++; d--; }
    return n;
  }
  function renderProgresso() {
    var n = totalLidos();
    Array.prototype.forEach.call(document.querySelectorAll('.prog-num'), function (e) { e.textContent = n; });
    Array.prototype.forEach.call(document.querySelectorAll('.prog-fill'), function (e) { e.style.width = (n / 24 * 100) + '%'; });
    $('prog-pct').textContent = Math.round(n / 24 * 100) + '%';
    // A estrela cresce ao longo da jornada (dias 1, 6, 12, 18 e 24)
    var nivel = n >= 24 ? 1.45 : n >= 18 ? 1.3 : n >= 12 ? 1.18 : n >= 6 ? 1.08 : 0.92;
    $('estrela-jornada').style.transform = 'scale(' + nivel + ') rotate(' + (n * 3.75) + 'deg)';
    $('prog-barra').setAttribute('aria-valuenow', n);
    var s = sequencia();
    var txt;
    if (HOJE < 1) { var f = diasParaComecar(); txt = f === 1 ? 'Começa amanhã, 1º de dezembro!' : 'Começa em ' + f + ' dias, terça, 1º de dezembro'; }
    else if (n === 24) txt = '✨ Jornada completa!';
    else if (s > 0) txt = '🔥 ' + s + (s === 1 ? ' dia seguido' : ' dias seguidos');
    else txt = 'Leia o capítulo de hoje para começar sua sequência';
    $('sequencia').textContent = txt;

    var agora = new Date();
    var html = '';
    var nomes = ['1ª vela', '2ª', '3ª', '4ª'];
    DOMINGOS_ADVENTO.forEach(function (d, i) {
      var acesa = agora >= d;
      html += '<span class="vela' + (i === 2 ? ' rosa' : '') + (acesa ? ' acesa' : '') + '" title="' + (i + 1) + 'º domingo do Advento: ' + d.getDate() + '/' + (d.getMonth() + 1) + '">' + nomes[i] + '</span>';
    });
    $('velas').innerHTML = html;
  }

  /* ---------- Calendário ---------- */
  function renderCalendario() {
    var html = '';
    for (var i = 1; i <= 24; i++) {
      var data = new Date(ANO, MES, i);
      var w = data.getDay();
      var c = 'dia';
      if (estado.lidos[i]) c += ' feito';
      if (w === 0) c += ' dom';
      if (i === 24) c += ' natal';
      if (i === HOJE) c += ' hoje';
      if (HOJE >= 1 && i > HOJE) c += ' futuro';
      if (i === sel) c += ' sel';
      var rot = SEMANA[w] + ', ' + i + ' de dezembro: Lucas ' + i + (estado.lidos[i] ? ', lido' : '');
      html += '<button class="' + c + '" data-dia="' + i + '" aria-label="' + rot + '"' + (i === sel ? ' aria-current="date"' : '') + '>' +
        SEMANA_CURTA[w] + '<strong>' + i + '</strong><span class="lc">Lc ' + i + '</span></button>';
    }
    $('dias').innerHTML = html;
  }
  $('dias').addEventListener('click', function (e) {
    var b = e.target.closest('.dia');
    if (!b) return;
    selecionar(+b.dataset.dia, true);
  });

  /* ---------- Leitura ---------- */
  function escapar(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function versiculos(cap) { return window.LUCAS[cap - 1].filter(function (x) { return x.v; }); }
  function minutosLeitura(cap) {
    var palavras = versiculos(cap).reduce(function (n, x) { return n + x.t.split(/\s+/).length; }, 0);
    return Math.max(3, Math.round(palavras / 170));
  }

  function renderLeitura() {
    var cap = sel;
    var data = new Date(ANO, MES, cap);
    $('cap-tag').textContent = 'Dia ' + cap + ' · ' + SEMANA[data.getDay()] + ', ' + cap + ' de dezembro';
    $('cap-titulo').textContent = 'Lucas, capítulo ' + cap;
    $('cap-resumo').textContent = window.DIAS[cap - 1].resumo + ' · cerca de ' + minutosLeitura(cap) + ' min de leitura';
    $('nota-ref-cap').textContent = 'Lc ' + cap;
    $('pergunta').textContent = window.DIAS[cap - 1].pergunta;

    var nota = estado.notas[cap] || {};
    var html = '', aberto = false, primeiro = true;
    window.LUCAS[cap - 1].forEach(function (x) {
      if (x.h) {
        if (aberto) html += '</p>';
        html += '<h4>' + escapar(x.h) + '</h4><p' + (primeiro ? ' class="abre"' : '') + '>';
        aberto = true; primeiro = false;
      } else {
        if (!aberto) { html += '<p' + (primeiro ? ' class="abre"' : '') + '>'; aberto = true; primeiro = false; }
        html += '<span class="vs' + (nota.favV === x.v ? ' fav' : '') + '" data-v="' + x.v + '" tabindex="0" role="button"><sup>' + x.v + '</sup>' + escapar(x.t) + '</span> ';
      }
    });
    if (aberto) html += '</p>';
    $('texto').innerHTML = html;

    var lido = !!estado.lidos[cap];
    $('lido').checked = lido;
    $('lido-rotulo').classList.toggle('marcado', lido);
    $('lido-texto').textContent = lido ? 'Capítulo ' + cap + ' lido. Que bom!' : 'Marcar capítulo ' + cap + ' como lido';

    $('anterior').disabled = cap === 1;
    $('proximo').disabled = cap === 24;

    $('fav-ref').value = nota.favRef || '';
    $('fav-texto').value = nota.favTexto || '';
    $('trecho').value = nota.trecho || '';
    $('proposito').value = nota.proposito || '';
    $('salvo-status').textContent = 'Salvo automaticamente neste aparelho';

    var aviso = $('aviso-topo');
    if (HOJE < 1) {
      var f = diasParaComecar();
      aviso.hidden = false;
      aviso.textContent = '🕯️ O desafio começa ' + (f === 1 ? 'amanhã' : 'em ' + f + ' dias') + ', na terça-feira, 1º de dezembro. Você já pode explorar o site e se preparar!';
    } else if (HOJE <= 24 && cap > HOJE) {
      aviso.hidden = false;
      aviso.textContent = 'Este capítulo é do dia ' + cap + '/12. Você pode lê-lo antes, mas a ideia é um capítulo por dia. 🙂';
    } else aviso.hidden = true;
  }

  function selecionar(cap, rolar) {
    pararLeitura();
    sel = cap;
    renderCalendario();
    renderLeitura();
    if (rolar) $('leitura').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* Versículo favorito ao tocar */
  function escolherVersiculo(el) {
    var v = +el.dataset.v;
    var item = versiculos(sel).filter(function (x) { return x.v === v; })[0];
    var nota = estado.notas[sel] || (estado.notas[sel] = {});
    if (nota.favV === v) {
      nota.favV = null; nota.favRef = ''; nota.favTexto = '';
    } else {
      nota.favV = v; nota.favRef = 'Lc ' + sel + ',' + v; nota.favTexto = item.t;
    }
    gravar();
    Array.prototype.forEach.call($('texto').querySelectorAll('.vs.fav'), function (n) { n.classList.remove('fav'); });
    if (nota.favV) el.classList.add('fav');
    $('fav-ref').value = nota.favRef;
    $('fav-texto').value = nota.favTexto;
    mostrarSalvo();
    renderDiarioContagem();
  }
  $('texto').addEventListener('click', function (e) {
    var el = e.target.closest('.vs'); if (el) escolherVersiculo(el);
  });
  $('texto').addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('vs')) { e.preventDefault(); escolherVersiculo(e.target); }
  });

  /* Marcar como lido */
  $('lido').addEventListener('change', function () {
    if (this.checked) estado.lidos[sel] = new Date().toISOString(); else delete estado.lidos[sel];
    gravar();
    renderLeitura(); renderCalendario(); renderProgresso();
    if (totalLidos() === 24 && !estado.festaVista) { estado.festaVista = true; gravar(); $('festa').hidden = false; }
  });
  $('anterior').addEventListener('click', function () { if (sel > 1) selecionar(sel - 1, true); });
  $('proximo').addEventListener('click', function () { if (sel < 24) selecionar(sel + 1, true); });

  /* Tamanho da letra */
  function aplicarFonte() { document.documentElement.style.setProperty('--fonte-texto', estado.fonte + 'px'); }
  $('fonte-menos').addEventListener('click', function () { estado.fonte = Math.max(16, estado.fonte - 2); aplicarFonte(); gravar(); });
  $('fonte-mais').addEventListener('click', function () { estado.fonte = Math.min(32, estado.fonte + 2); aplicarFonte(); gravar(); });

  /* Ouvir (leitura em voz alta do navegador) */
  var falando = false;
  function vozPortugues() {
    var vozes = window.speechSynthesis.getVoices();
    return vozes.filter(function (v) { return /pt[-_]BR/i.test(v.lang); })[0] || vozes.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null;
  }
  function pararLeitura() {
    if (!('speechSynthesis' in window)) return;
    falando = false;
    window.speechSynthesis.cancel();
    $('ouvir').classList.remove('ativo');
    $('ouvir').textContent = '🔊 Ouvir';
    Array.prototype.forEach.call(document.querySelectorAll('.vs.lendo'), function (n) { n.classList.remove('lendo'); });
  }
  $('ouvir').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) { alert('Seu navegador não oferece leitura em voz alta.'); return; }
    if (falando) { pararLeitura(); return; }
    falando = true;
    this.classList.add('ativo');
    this.textContent = '⏹ Parar';
    var lista = versiculos(sel), i = 0, voz = vozPortugues();
    (function proximo() {
      if (!falando || i >= lista.length) { pararLeitura(); return; }
      var x = lista[i++];
      var u = new SpeechSynthesisUtterance(x.t);
      u.lang = 'pt-BR'; u.rate = 0.95; if (voz) u.voice = voz;
      var el = $('texto').querySelector('.vs[data-v="' + x.v + '"]');
      u.onstart = function () { Array.prototype.forEach.call(document.querySelectorAll('.vs.lendo'), function (n) { n.classList.remove('lendo'); }); if (el) el.classList.add('lendo'); };
      u.onend = proximo;
      u.onerror = function () { pararLeitura(); };
      window.speechSynthesis.speak(u);
    })();
  });

  /* ---------- Anotações ---------- */
  var tempo;
  function mostrarSalvo() {
    $('salvo-status').textContent = gravar() ? 'Salvo ✓' : 'Não foi possível salvar neste navegador';
  }
  ['fav-ref', 'fav-texto', 'trecho', 'proposito'].forEach(function (id) {
    $(id).addEventListener('input', function () {
      var nota = estado.notas[sel] || (estado.notas[sel] = {});
      nota.favRef = $('fav-ref').value;
      nota.favTexto = $('fav-texto').value;
      nota.trecho = $('trecho').value;
      nota.proposito = $('proposito').value;
      $('salvo-status').textContent = 'Salvando…';
      clearTimeout(tempo);
      tempo = setTimeout(function () { mostrarSalvo(); renderDiarioContagem(); }, 500);
    });
  });
  $('salvar').addEventListener('click', function () { clearTimeout(tempo); mostrarSalvo(); renderDiarioContagem(); });

  /* ---------- Diário ---------- */
  function temConteudo(n) { return n && (n.favRef || n.favTexto || n.trecho || n.proposito); }
  function contarAnotacoes() { var n = 0; for (var i = 1; i <= 24; i++) if (temConteudo(estado.notas[i])) n++; return n; }
  function renderDiarioContagem() {
    var n = contarAnotacoes();
    $('diario-contagem').textContent = n === 0 ? 'Nenhuma anotação ainda' : n === 1 ? '1 anotação salva' : n + ' anotações salvas';
  }
  function htmlDiario() {
    var html = '';
    for (var i = 1; i <= 24; i++) {
      var n = estado.notas[i];
      if (!temConteudo(n)) continue;
      var data = new Date(ANO, MES, i);
      html += '<div class="entrada"><h4>Lucas ' + i + '<small>' + SEMANA[data.getDay()] + ', ' + i + '/12' + (estado.lidos[i] ? ' · lido em ' + new Date(estado.lidos[i]).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '') + '</small></h4>';
      if (n.favRef || n.favTexto) html += '<div class="rot">Versículo que mais me tocou' + (n.favRef ? ' · ' + escapar(n.favRef) : '') + '</div>' + (n.favTexto ? '<blockquote>' + escapar(n.favTexto) + '</blockquote>' : '');
      if (n.trecho) html += '<div class="rot">Trecho preferido</div><p>' + escapar(n.trecho) + '</p>';
      if (n.proposito) html += '<div class="rot">O que levo para hoje</div><p>' + escapar(n.proposito) + '</p>';
      html += '</div>';
    }
    return html;
  }
  function renderDiario() {
    $('diario-lista').innerHTML = htmlDiario() || '<p class="vazio">Suas anotações vão aparecer aqui conforme você for escrevendo.</p>';
  }
  function abrirDiario() {
    renderDiario();
    var d = $('diario');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function fecharDiario() { var d = $('diario'); if (d.close) d.close(); else d.removeAttribute('open'); }
  // O PDF é montado numa área própria, fora da janela do diário, para sair sempre com todos os dias,
  // seja qual for a rolagem da janela.
  function imprimirDiario() {
    var lidos = totalLidos();
    $('impressao').innerHTML =
      '<div class="imp-topo"><div class="eyebrow escuro">Desafio do Advento · 1 a 24 de dezembro de 2026</div>' +
      '<h1>Meu Diário Espiritual</h1><p>24 dias com o Evangelho de Lucas · ' + lidos + (lidos === 1 ? ' capítulo lido' : ' capítulos lidos') + ' · ' + contarAnotacoes() + ' anotações</p></div>' +
      (htmlDiario() || '<p class="vazio">Nenhuma anotação ainda.</p>');
    fecharDiario();
    document.body.classList.add('imprimindo');
    setTimeout(function () { window.print(); }, 80);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('imprimindo'); });
  $('ver-diario').addEventListener('click', abrirDiario);
  $('menu-diario').addEventListener('click', abrirDiario);
  $('diario-fechar').addEventListener('click', fecharDiario);
  $('baixar-pdf').addEventListener('click', imprimirDiario);
  $('diario-pdf').addEventListener('click', imprimirDiario);
  $('festa-fechar').addEventListener('click', function () { $('festa').hidden = true; });
  $('festa-diario').addEventListener('click', function () { $('festa').hidden = true; abrirDiario(); });

  /* ---------- App no celular ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    var tinhaControle = !!navigator.serviceWorker.controller, recarregou = false;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        // Ao voltar para o app, procura uma versão nova do site.
        document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
      }).catch(function () {});
    });
    // Quando uma versão nova assume, recarrega uma vez para usá-la.
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (tinhaControle && !recarregou) { recarregou = true; location.reload(); }
    });
  }
  (function dicaInstalar() {
    var ua = navigator.userAgent;
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var instalado = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    var fechada = false;
    try { fechada = localStorage.getItem(CHAVE + '-dica') === '1'; } catch (e) {}
    if (!ios || instalado || fechada) return;
    $('dica-app').hidden = false;
    $('dica-fechar').addEventListener('click', function () {
      $('dica-app').hidden = true;
      try { localStorage.setItem(CHAVE + '-dica', '1'); } catch (e) {}
    });
  })();

  /* ---------- Início ---------- */
  aplicarFonte();
  renderProgresso();
  renderCalendario();
  renderLeitura();
  renderDiarioContagem();
})();
