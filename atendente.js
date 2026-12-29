/* MARCA-DE-VERSAO: atendente-v2026-12-29a-chat-do-site
   VLSolutions: atendente do site. Arquivo IGUAL no Portal-VLS (public/lib/atendente.js) e no site (atendente.js).
   No site, pergunta ao Portal se esta ligado e so entao aparece. No Portal, a tela Atendimento abre a previa.
   Todos os textos de negocio vem do Portal. O botao de WhatsApp do site continua como esta. */
(function () {
  if (window.VLSAtendente) return;
  var URL_API = 'https://vls-crm.vlsolutions.workers.dev/api/publico/atende';

  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* Resposta aprovada que melhor casa com o texto, ou null. Expressao de varias palavras vale mais. */
  function responder(duvidas, texto) {
    var t = ' ' + norm(texto) + ' ', melhor = null, nota = 0;
    duvidas.forEach(function (d) {
      var n = norm(d.p) && t.indexOf(' ' + norm(d.p) + ' ') >= 0 ? 10 : 0;
      String(d.ch || '').split(',').forEach(function (c) {
        c = norm(c);
        if (c && (t.indexOf(' ' + c + ' ') >= 0 || t.indexOf(' ' + c + 's ') >= 0)) n += c.split(' ').length * 2 - 1;
      });
      if (n > nota) { nota = n; melhor = d; }
    });
    return melhor;
  }
  function foneOk(s) { var d = String(s).replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d.length === 10 || (d.length === 11 && d[2] === '9'); }

  var CSS =
    '.vat-b{position:fixed;right:20px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:9989;height:50px;padding:0 20px;border-radius:25px;border:1px solid #B7892D;' +
    'background:#111;color:#fff;font:600 14px "DM Sans",Arial,sans-serif;cursor:pointer;box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.vat-b.sobe{bottom:calc(240px + env(safe-area-inset-bottom,0px))}' +
    '.vat{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:9995;width:372px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 40px));height:min(600px,calc(100dvh - 40px));' +
    'display:flex;flex-direction:column;background:#fff;color:#1a1a1a;border-radius:14px;overflow:hidden;box-shadow:0 16px 50px rgba(0,0,0,.35);font:400 15px/1.45 "DM Sans",Arial,sans-serif;text-align:left}' +
    '.vat.previa{position:relative;right:auto;bottom:auto;z-index:1;width:100%;max-width:400px;height:600px;box-shadow:0 2px 14px rgba(0,0,0,.16)}' +
    '.vat *{box-sizing:border-box}.vat-t{display:flex;align-items:center;justify-content:space-between;background:#111;color:#fff;padding:12px 8px 12px 16px;border-bottom:2px solid #B7892D}' +
    '.vat-t b{display:block;font-size:15px}.vat-t small{color:#d9d4c8;font-size:12px}.vat-x{background:none;border:0;color:#fff;font-size:24px;width:44px;height:44px;cursor:pointer}' +
    '.vat-m{flex:1;overflow-y:auto;padding:14px;background:#f6f5f2}.vat-m p{margin:0 0 10px;padding:9px 12px;border-radius:12px;max-width:88%;width:fit-content;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;color:#1a1a1a}' +
    '.vat-m .r{background:#fff;border:1px solid #e4e1da;border-bottom-left-radius:3px}.vat-m .v{background:#111;color:#fff;margin-left:auto;border-bottom-right-radius:3px}' +
    '.vat-m .a{background:#fbe9e7;color:#8c1d18;border:1px solid #b3261e}.vat-o{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}' +
    '.vat-o button,.vat-o a{min-height:42px;padding:8px 14px;border-radius:21px;border:1px solid #B7892D;background:#fff;color:#1a1a1a;font:500 14px "DM Sans",Arial,sans-serif;cursor:pointer;text-decoration:none;text-align:left}' +
    '.vat-o button:hover{background:#faf6ec}.vat-o .f{background:#946d1f;border-color:#946d1f;color:#fff;font-weight:600}.vat-o .f:hover{background:#7d5b18}.vat-o .z{background:#137a3e;border-color:#137a3e;color:#fff;font-weight:600;display:flex;align-items:center}' +
    '.vat-f{display:flex;gap:8px;padding:10px;border-top:1px solid #e4e1da;background:#fff}.vat-f input{flex:1;min-width:0;height:44px;border:1px solid #8a857b;border-radius:8px;padding:0 12px;font:400 16px "DM Sans",Arial,sans-serif;color:#1a1a1a;background:#fff}' +
    '.vat-f button{height:44px;padding:0 16px;border:0;border-radius:8px;background:#111;color:#fff;font:600 14px "DM Sans",Arial,sans-serif;cursor:pointer}' +
    '.vat-l{display:flex;gap:10px;align-items:flex-start;font-size:14px;margin:0 0 12px;cursor:pointer}.vat-l input{width:20px;height:20px;margin:1px 0 0;flex-shrink:0}.vat-m a.p{color:#7a5a19}' +
    '.vat :focus-visible,.vat-b:focus-visible{outline:3px solid #D4A843;outline-offset:2px}.vat-h{position:absolute;left:-9999px}@media print{.vat,.vat-b{display:none}}' +
    '@media(max-width:480px){.vat:not(.previa){right:0;left:0;bottom:0;width:100%;max-width:none;height:min(86vh,640px);height:min(86dvh,640px);border-radius:14px 14px 0 0}}';
  function estilo() { if (document.getElementById('vat-css')) return; var s = document.createElement('style'); s.id = 'vat-css'; s.textContent = CSS; document.head.appendChild(s); }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }

  /* cfg: roteiro do Portal. o: { alvo (previa), visita: {p, o}, enviar(corpo) devolve Promise, aoFechar } */
  function abrir(cfg, o) {
    estilo();
    var T = cfg.textos, D = {}, duvidas = [], vistos = {}, i = -1, modo = 'menu', ultimo = document.activeElement, token = '';
    var cx = el('div', 'vat' + (o.alvo ? ' previa' : '')); cx.setAttribute('role', 'dialog'); cx.setAttribute('aria-label', 'Atendente virtual da VLSolutions');
    var topo = el('div', 'vat-t'), tit = el('div'); tit.appendChild(el('b', '', 'VLSolutions')); tit.appendChild(el('small', '', 'Atendente virtual')); topo.appendChild(tit);
    var msgs = el('div', 'vat-m'); msgs.setAttribute('role', 'log'); msgs.setAttribute('aria-live', 'polite');
    /* Sem <form>: o contador.js e o analytics.js do site contam todo envio de formulario como pedido de orcamento. */
    var form = el('div', 'vat-f'), campo = el('input'), manda = el('button', '', 'Enviar'); manda.type = 'button'; campo.type = 'text'; campo.maxLength = 400; campo.autocomplete = 'off';
    form.appendChild(campo); form.appendChild(manda);
    if (!o.alvo) { var x = el('button', 'vat-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar o chat'); x.onclick = fechar; topo.appendChild(x); }
    cx.appendChild(topo); cx.appendChild(msgs); cx.appendChild(form);
    (o.alvo || document.body).appendChild(cx);
    cx.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !o.alvo) fechar(); });
    function fechar() { cx.style.display = 'none'; if (o.aoFechar) o.aoFechar(); if (ultimo && ultimo.focus) ultimo.focus(); }

    function fim() { msgs.scrollTop = msgs.scrollHeight; }
    function diz(t, c) { msgs.appendChild(el('p', c || 'r', t)); fim(); }
    function limpaOp() { [].forEach.call(msgs.querySelectorAll('.vat-o,.vat-l,.vat-h'), function (n) { n.remove(); }); }
    function opcoes(l) {
      var b = el('div', 'vat-o');
      l.forEach(function (q) { var k = el('button', q.f ? 'f' : '', q.t); k.type = 'button'; k.onclick = q.fn; b.appendChild(k); });
      msgs.appendChild(b); fim(); return b;
    }
    function passo(e) { if (vistos[e]) return; vistos[e] = 1; o.enviar({ a: 'passo', e: e, origem: o.visita.o }).catch(function () {}); }
    function escreve(ph, tipo, ac) { campo.placeholder = ph; campo.setAttribute('aria-label', ph); campo.inputMode = tipo || 'text'; campo.autocomplete = ac || 'off'; }

    function menu() {
      modo = 'menu'; limpaOp(); escreve('Escreva a sua dúvida');
      opcoes([{ t: i >= 0 ? 'Continuar o pedido' : 'Pedir atendimento', f: 1, fn: function () { modo = 'pedido'; if (i < 0) i = 0; pergunta(); } }]
        .concat(T.duvidas.slice(0, 30).map(function (d) { return { t: d.p, fn: function () { diz(d.p, 'v'); resposta(d); } }; })));
    }
    function resposta(d) { limpaOp(); diz(d.r); if (duvidas.indexOf(d.p) < 0) duvidas.push(d.p); menuCurto(); }
    function menuCurto() {
      modo = 'menu'; escreve('Escreva a sua dúvida');
      opcoes([{ t: i >= 0 ? 'Continuar o pedido' : 'Pedir atendimento', f: 1, fn: function () { modo = 'pedido'; if (i < 0) i = 0; pergunta(); } }, { t: 'Ver outras dúvidas', fn: menu }]);
    }
    function pergunta() {
      limpaOp();
      var e = cfg.etapas[i];
      if (!e) return conferir();
      diz(e.p);
      escreve(e.livre || 'Escolha uma opção acima', e.id === 'whatsapp' ? 'tel' : 'text', e.id === 'whatsapp' ? 'tel-national' : e.id === 'nome' ? 'name' : 'off');
      var l = (e.op || []).map(function (q) { return { t: q.t, fn: function () { segue(e, q.v, q.t); } }; });
      if (e.pular) l.push({ t: e.pular, fn: function () { segue(e, '', e.pular); } });
      if (i > 0) l.push({ t: 'Voltar', fn: function () { i--; pergunta(); } });
      if (l.length) opcoes(l);
      if (!e.op && !(o.alvo && i < 1)) campo.focus();
    }
    function segue(e, v, t) {
      diz(t, 'v'); D[e.id] = v; passo(e.id);
      if (e.id === 'prazo' && v === 'RISCO') diz(T.risco, 'a');
      i++; pergunta();
    }
    function conferir() {
      modo = 'aceite'; limpaOp(); escreve('Marque a autorização acima');
      diz('Confira: ' + D.nome + ', WhatsApp ' + D.whatsapp + ', ' + D.cidade + '.');
      var lb = el('label', 'vat-l'), ck = el('input'); ck.type = 'checkbox'; lb.appendChild(ck);
      var tx = el('span', '', cfg.aceite + ' '), po = el('a', 'p', 'Política de Privacidade'); po.href = 'https://vlsolutions.com.br/politica-de-privacidade.html'; po.target = '_blank'; po.rel = 'noopener'; tx.appendChild(po); lb.appendChild(tx); msgs.appendChild(lb);
      var hp = el('input', 'vat-h'); hp.name = 'site'; hp.tabIndex = -1; hp.setAttribute('aria-hidden', 'true'); hp.autocomplete = 'off'; msgs.appendChild(hp);
      var indo = false;
      opcoes([{ t: 'Enviar pedido', f: 1, fn: function () {
        if (!ck.checked) { diz('Marque a autorização para eu poder registrar o pedido.'); return; }
        if (indo) return; indo = true;
        var corpo = { a: 'enviar', consentimento: true, duvidas: duvidas, pagina: o.visita.p, origem: o.visita.o, site: hp.value };
        for (var k in D) corpo[k] = D[k];
        o.enviar(corpo).then(function (r) { if (!r || !r.ok) throw new Error(r && r.erro || ''); token = r.t || ''; pronto(true); })
          .catch(function (err) { indo = false; if (err.message) diz(err.message); else { diz('Não consegui registrar agora. Mande direto pelo WhatsApp, a mensagem já está pronta.'); pronto(false); } });
      } }, { t: 'Corrigir dados', fn: function () { modo = 'pedido'; i = 5; pergunta(); } }]);
    }
    function pronto(ok) {
      modo = 'menu'; limpaOp(); if (ok) diz(T.fim); i = -1; escreve('Escreva a sua dúvida');
      var nome = function (id) { var e = cfg.etapas.filter(function (q) { return q.id === id; })[0]; var a = (e.op || []).filter(function (q) { return q.v === D[id]; })[0]; return a ? a.t : D[id]; };
      var txt = 'Olá, Vinicius! Fiz um pedido pelo site.\nNome: ' + D.nome + '\nAssunto: ' + nome('servico') + '\nSou: ' + nome('funcao') + '\nCidade: ' + D.cidade + '\nPrazo: ' + nome('prazo') + (D.detalhe ? '\nCaso: ' + D.detalhe : '');
      var b = el('div', 'vat-o'), a = el('a', 'z', 'Abrir o WhatsApp'); a.href = 'https://wa.me/' + cfg.numero + '?text=' + encodeURIComponent(txt); a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('click', function (ev) { if (o.alvo) { ev.preventDefault(); diz('Prévia: no site, o WhatsApp abre com este texto:\n\n' + txt); return; } if (token) o.enviar({ a: 'abriu_wa', t: token }).catch(function () {}); });
      b.appendChild(a); msgs.appendChild(b); a.focus(); fim();
    }

    manda.onclick = mandar;
    campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); mandar(); } });
    function mandar() {
      var v = campo.value.trim(); if (!v) return;
      var e = modo === 'pedido' && cfg.etapas[i];
      if (e && e.livre) {
        if (e.id === 'whatsapp' && !foneOk(v)) { diz('Confira o número: DDD e celular, como 27 99999-9999.'); return; }
        if (e.id !== 'detalhe' && v.length < 2) return;
        campo.value = ''; segue(e, v, v); return;
      }
      campo.value = '';
      if (modo === 'aceite') { diz('Para registrar o pedido, marque a autorização e toque em Enviar pedido.'); return; }
      diz(v, 'v');
      var d = responder(T.duvidas, v);
      if (d) resposta(d); else { limpaOp(); if (duvidas.length < 10) duvidas.push(v); diz(T.sem_resposta); menuCurto(); }
    }

    diz(T.saudacao); menu(); msgs.scrollTop = 0; passo('abriu');
    /* No celular o foco abriria o teclado por cima das opcoes. */
    if (!o.alvo && window.matchMedia('(pointer: fine)').matches) campo.focus({ preventScroll: true });
    return { mostrar: function () { cx.style.display = ''; campo.focus(); } };
  }

  window.VLSAtendente = { abrir: abrir, responder: responder };

  /* ---------- so no site */
  if (!/(^|\.)vlsolutions\.com\.br$/.test(location.hostname) || /^(portal|crm)\./.test(location.hostname)) return;
  function chama(corpo) {
    return fetch(URL_API, corpo ? { method: 'POST', body: JSON.stringify(corpo), keepalive: true, headers: { 'content-type': 'text/plain' } } : {}).then(function (r) { return r.json(); });
  }
  chama().then(function (cfg) {
    if (!cfg || !cfg.ligado) return;
    estilo();
    var chat = null, b = el('button', 'vat-b', 'Tirar uma dúvida'); b.type = 'button';
    b.onclick = function () {
      b.style.display = 'none';
      if (chat) { chat.mostrar(); return; }
      var v = {}, eq = null;
      try { v = JSON.parse(sessionStorage.getItem('vls-contador') || '{}') || {}; eq = localStorage.getItem('vls-equipe'); } catch (e) { v = {}; }
      chat = abrir(cfg, { visita: { p: v.p || location.pathname, o: v.o || 'direto' }, aoFechar: function () { b.style.display = ''; b.focus(); },
        /* Aparelho da equipe: o pedido vai, o funil nao conta. */
        enviar: function (c) { return eq && c.a === 'passo' ? Promise.resolve() : chama(c); } });
    };
    document.body.appendChild(b);
    var ajustar = function () { b.classList.toggle('sobe', !!document.querySelector('.vls-ck')); };
    ajustar(); if (window.MutationObserver) new MutationObserver(ajustar).observe(document.body, { childList: true });
  }).catch(function () { /* Portal fora do ar: o site segue com o botao de WhatsApp */ });
})();
