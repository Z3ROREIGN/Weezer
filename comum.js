const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dinheiro = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = v => new Date(v).toLocaleString('pt-BR');
const NOMES_STATUS = { aguardando_pagamento: 'Aguardando pagamento', pago: 'Pago', entregue: 'Entregue', cancelado: 'Cancelado' };

async function api(caminho, metodo = 'GET', corpo) {
  const r = await fetch('/api/' + caminho, { method: metodo, headers: { 'Content-Type': 'application/json', 'X-Weezer': '1' }, body: corpo ? JSON.stringify(corpo) : undefined });
  const j = await r.json();
  if (!r.ok) throw new Error(j.erro || 'Erro.');
  return j;
}
function avisar(msg) {
  const a = $('#aviso-flutuante');
  (document.querySelector('dialog[open]') || document.body).appendChild(a);
  a.textContent = msg; a.style.display = 'block';
  clearTimeout(a.t); a.t = setTimeout(() => { a.style.display = 'none'; }, 3500);
}
function abrir(html) {
  const d = $('#janela');
  document.body.appendChild($('#aviso-flutuante'));
  d.innerHTML = `<div class="entre"><span></span><button type="button" class="sec" data-acao="fechar">Fechar</button></div>${html}`;
  if (!d.open) d.showModal();
}
const fechar = () => { document.body.appendChild($('#aviso-flutuante')); $('#janela').close(); };
function aplicarMarca(c) {
  document.documentElement.style.setProperty('--cor', c.cor);
  document.querySelectorAll('.marca img').forEach(i => { i.src = c.logo || '/logo.svg'; });
  document.querySelectorAll('.marca span').forEach(s => { s.textContent = c.nome; });
}
function emblema(nome) {
  let h = 2166136261;
  for (const c of nome) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const matiz = h % 360; let blocos = '', bits = h;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) {
    bits = Math.imul(bits, 1103515245) + 12345 >>> 0;
    if (bits & 0x10000) for (const px of new Set([x, 5 - x])) blocos += `<rect x="${px + 5}" y="${y + 3}" width="1" height="1"/>`;
  }
  return `<svg class="foto" viewBox="0 0 16 12" shape-rendering="crispEdges" role="img" aria-label="${esc(nome)}" fill="hsl(${matiz} 75% 65%)">${blocos}</svg>`;
}
const foto = p => p.imagem ? `<img class="foto" src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy">` : emblema(p.nome);
function lerImagem(input) {
  const f = input.files[0];
  if (!f) return Promise.resolve(null);
  if (f.size > 500 * 1024) return Promise.reject(new Error('Imagem maior que 500 KB.'));
  return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); });
}
let relogio;
function abrirChat(id) {
  clearInterval(relogio);
  abrir(`<h2>Chat do pedido #${id}</h2><div id="msgs"></div><form id="chat"><input name="texto" maxlength="500" required autocomplete="off" aria-label="Mensagem"><button>Enviar</button></form>`);
  const caixa = $('#msgs'), f = $('#chat');
  const mostrar = l => { caixa.innerHTML = l.map(m => `<div class="item"><b>${m.loja ? 'Vendedor' : 'Cliente'}</b> <small class="suave">${data(m.em)}</small><br>${esc(m.texto)}</div>`).join('') || '<p>Envie a primeira mensagem.</p>'; };
  const ler = () => (caixa.isConnected && $('#janela').open ? api(`pedidos/${id}/chat`).then(mostrar).catch(() => {}) : clearInterval(relogio));
  f.onsubmit = async e => {
    e.preventDefault(); e.stopPropagation();
    try { mostrar(await api(`pedidos/${id}/chat`, 'POST', { texto: f.elements.texto.value })); f.reset(); } catch (err) { avisar(err.message); }
  };
  ler(); relogio = setInterval(ler, 8000);
}
