let loja, categoria = 'Todos';
let carrinho = {};
try { carrinho = JSON.parse(localStorage.getItem('carrinho')) || {}; } catch {}
const guardar = () => { try { localStorage.setItem('carrinho', JSON.stringify(carrinho)); } catch {} };
const produto = id => loja.produtos.find(p => p.id === Number(id));
const vendavel = p => p && p.preco > 0 && p.estoque > 0;

async function carregar() {
  loja = await api('loja');
  for (const id of Object.keys(carrinho)) {
    const p = produto(id);
    if (!vendavel(p)) delete carrinho[id]; else carrinho[id] = Math.min(carrinho[id], p.estoque);
  }
  guardar();
  const c = loja.config;
  aplicarMarca(c);
  document.title = `${c.nome} — Loja Anime Pixel Legends`;
  $('#slogan').textContent = c.slogan;
  $('#recado').textContent = c.aviso;
  const atual = $('#raridade').value;
  const raridades = ['Divino', 'Secreto', 'Mítico', 'Lendário', 'Épico', 'Raro', 'Comum', 'A definir'].filter(r => loja.produtos.some(p => p.raridade === r));
  $('#raridade').innerHTML = '<option value="">Todas as raridades</option>' + raridades.map(r => `<option>${r}</option>`).join('');
  $('#raridade').value = atual;
  menu(); listar();
}
function menu() {
  const u = loja.usuario;
  const n = Object.values(carrinho).reduce((a, b) => a + b, 0);
  $('#menu').innerHTML = `<button data-acao="carrinho">Carrinho (${n})</button>` + (u
    ? `<button class="sec" data-acao="pedidos">Meus pedidos</button><button class="sec" data-acao="conta">${esc(u.usuario)}</button>${u.admin ? '<a href="/admin">Painel admin</a>' : ''}<button class="sec" data-acao="sair">Sair</button>`
    : `<button class="sec" data-acao="entrar">Entrar / Criar conta</button>`);
}
function listar() {
  const cats = ['Todos', ...new Set(loja.produtos.map(p => p.categoria))];
  if (!cats.includes(categoria)) categoria = 'Todos';
  $('#abas').innerHTML = cats.map(c => `<button data-acao="aba" data-v="${esc(c)}" class="${c === categoria ? 'ativa' : ''}">${esc(c)}</button>`).join('');
  const q = $('#busca').value.trim().toLowerCase(), r = $('#raridade').value, o = $('#ordem').value;
  const lista = loja.produtos.filter(p => (categoria === 'Todos' || p.categoria === categoria) && (!r || p.raridade === r) && p.nome.toLowerCase().includes(q));
  if (o === 'padrao') lista.sort((a, b) => b.destaque - a.destaque);
  if (o === 'nome') lista.sort((a, b) => a.nome.localeCompare(b.nome));
  if (o === 'menor' || o === 'maior') lista.sort((a, b) => !a.preco - !b.preco || (o === 'menor' ? a.preco - b.preco : b.preco - a.preco));
  $('#contagem').textContent = `${lista.length} produto(s)`;
  $('#grade').innerHTML = lista.map(p => `<article class="card">${foto(p)}
    <span class="tag ${esc(p.raridade.split(' ')[0])}">${p.destaque ? '★ ' : ''}${esc(p.raridade === 'A definir' ? p.categoria : p.raridade)}</span>
    <h3><a href="/produto.html?id=${p.id}">${esc(p.nome)}</a></h3><p>${esc(p.descricao)}</p>
    <div class="fim"><span class="preco">${p.preco > 0 ? dinheiro(p.preco) : 'Em breve'}</span>
    <p>${p.estoque > 0 ? `${p.estoque} em estoque` : 'Sem estoque'}</p>
    <button data-acao="add" data-v="${p.id}" ${vendavel(p) ? '' : 'disabled'}>${vendavel(p) ? 'Adicionar' : 'Indisponível'}</button></div></article>`).join('')
    || '<p>Nenhum produto encontrado.</p>';
}
function verCarrinho() {
  const itens = Object.entries(carrinho).map(([id, q]) => [produto(id), q]);
  const total = itens.reduce((s, [p, q]) => s + p.preco * q, 0);
  abrir(`<h2>Seu carrinho</h2>${itens.map(([p, q]) => `<div class="item entre"><span>${q}× ${esc(p.nome)}<br><small class="suave">${dinheiro(p.preco * q)}</small></span>
    <span><button class="sec" data-acao="menos" data-v="${p.id}" aria-label="Menos">−</button> <button class="sec" data-acao="mais" data-v="${p.id}" aria-label="Mais">+</button></span></div>`).join('') || '<p>Carrinho vazio.</p>'}
    ${itens.length ? `<div class="entre"><b>Total: ${dinheiro(total)}</b><button data-acao="finalizar">Finalizar pedido</button></div>` : ''}`);
}
function pagamento(p) {
  if (!p.pix) return '<p>Fale com a loja sobre este pedido.</p>';
  return `<p>Total: <b>${dinheiro(p.total)}</b></p><img class="foto" style="max-width:240px" src="${esc(p.pix.qr)}" alt="QR Code Pix">
    <label>Pix copia e cola<textarea readonly rows="4">${esc(p.pix.copia)}</textarea></label>
    <button data-acao="copiar" data-v="${esc(p.pix.copia)}">Copiar código</button> <button class="sec" data-acao="verificar" data-v="${p.id}">Já paguei</button>`;
}
const entrega = p => p.itens.filter(i => i.contas).map(i => `<p><b>${esc(i.nome)}</b><br>${i.contas.map(esc).join('<br>')}</p>`).join('')
  + `<p><button data-acao="chat" data-v="${p.id}">Abrir chat com o vendedor</button></p>`;
let espera;
function aguardar(id) {
  clearInterval(espera);
  const marca = $('#janela h2');
  espera = setInterval(async () => {
    if (!marca.isConnected || !$('#janela').open) return clearInterval(espera);
    const p = await api(`pedidos/${id}/verificar`, 'POST').catch(() => null);
    if (p && p.status !== 'aguardando_pagamento') { clearInterval(espera); entregue(p); }
  }, 8000);
}
const entregue = p => abrir(`<h2>Pagamento confirmado, pedido #${p.id}</h2>${entrega(p)}`);
function telaEntrar(criar) {
  abrir(`<h2>${criar ? 'Criar conta' : 'Entrar'}</h2><form data-form="${criar ? 'cadastro' : 'login'}">
    <label>Usuário<input name="usuario" required autocomplete="username" maxlength="20"></label>
    <label>Senha da loja (não use a do Roblox)<input name="senha" type="password" required minlength="${criar ? 8 : 1}" autocomplete="${criar ? 'new-password' : 'current-password'}"></label>
    ${criar ? '<label>Seu nick no Roblox (para a entrega)<input name="roblox" required maxlength="20"></label>' : ''}
    <button>${criar ? 'Criar conta' : 'Entrar'}</button></form>
    <p><button class="sec" data-acao="${criar ? 'entrar' : 'criar'}">${criar ? 'Já tenho conta' : 'Criar uma conta'}</button></p>`);
}
const acoes = {
  fechar,
  aba: v => { categoria = v; listar(); },
  add: v => {
    const p = produto(v);
    if ((carrinho[v] || 0) >= p.estoque) return avisar('Não há mais unidades em estoque.');
    carrinho[v] = (carrinho[v] || 0) + 1; guardar(); menu(); avisar(`${p.nome} no carrinho.`);
  },
  mais: v => { acoes.add(v); verCarrinho(); },
  menos: v => { if (--carrinho[v] <= 0) delete carrinho[v]; guardar(); menu(); verCarrinho(); },
  carrinho: () => { location.href = '/carrinho.html'; },
  entrar: () => telaEntrar(false),
  criar: () => telaEntrar(true),
  sair: async () => { await api('sair', 'POST'); await carregar(); },
  conta: async () => {
    const p = await api('perfil');
    abrir(`<h2>Meu perfil</h2><form data-form="perfil">
      <div class="perfil-cabecalho">${p.avatar ? `<img class="perfil-avatar" src="${esc(p.avatar)}" alt="Foto do perfil">` : '<div class="perfil-avatar perfil-vazio">W</div>'}
      <label>Foto de perfil<input name="foto" type="file" accept="image/png,image/jpeg,image/webp"></label></div>
      <label>Nome de exibição<input name="nome" required minlength="2" maxlength="60" value="${esc(p.nome)}"></label>
      <label>Descrição<textarea name="descricao" maxlength="240" rows="3">${esc(p.descricao)}</textarea></label>
      <label>Data de nascimento<input name="nascimento" type="date" value="${esc(p.nascimento)}"></label>
      <label>CPF para pagamentos<input name="cpf" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="${p.cpfMascarado ? 'Salvo: '+p.cpfMascarado+' (deixe vazio para manter)' : '000.000.000-00'}"></label>
      <small class="suave">O CPF é armazenado criptografado e reutilizado no Pix. Nunca aparece completo no perfil.</small>
      <button>Salvar perfil</button></form>
      <hr><h3>Segurança</h3><form data-form="senha"><label>Senha atual<input name="atual" type="password" required></label><label>Nova senha<input name="nova" type="password" minlength="8" required></label><button>Alterar senha</button></form>`);
  },
  pedidos: async () => {
    const l = await api('meus-pedidos');
    abrir(`<h2>Meus pedidos</h2>${l.map(p => `<div class="item"><b>Pedido #${p.id}</b> · ${NOMES_STATUS[p.status]}<br><small class="suave">${data(p.criadoEm)}</small><br>${p.itens.map(i => `${i.qtd}× ${esc(i.nome)}`).join(', ')}
      ${p.status === 'aguardando_pagamento' ? pagamento(p) : `<br>${dinheiro(p.total)}${p.status === 'cancelado' ? '' : entrega(p)}`}</div>`).join('') || '<p>Você ainda não fez pedidos.</p>'}`);
  },
  chat: abrirChat,
  copiar: async v => { await navigator.clipboard.writeText(v); avisar('Código copiado.'); },
  verificar: async v => {
    const p = await api(`pedidos/${v}/verificar`, 'POST');
    if (p.status === 'aguardando_pagamento') avisar('Pagamento ainda não confirmado.'); else entregue(p);
  },
  finalizar: async () => {
    if (!loja.usuario) { avisar('Entre ou crie uma conta para finalizar.'); return telaEntrar(false); }
    const perfil = await api('perfil');
    abrir(`<h2>Pagar com Pix</h2><p class="suave">${perfil.cpfMascarado ? 'CPF salvo: '+esc(perfil.cpfMascarado)+'. Será usado automaticamente.' : 'Complete seu CPF no perfil ou informe abaixo.'}</p><form id="pagar"><label>Nome de quem vai pagar<input name="nome" required minlength="3" value="${esc(perfil.nome)}"></label><label>CPF<input name="cpf" inputmode="numeric" maxlength="14" placeholder="${perfil.cpfMascarado ? 'CPF já salvo — não precisa preencher' : '000.000.000-00'}"></label><label>Cupom de desconto (opcional)<input name="cupom" maxlength="20"></label><button>Gerar Pix</button></form>`);
    const f = $('#pagar');
    f.onsubmit = async e => {
      e.preventDefault(); e.stopPropagation();
      f.querySelector('button').disabled = true;
      try {
        const p = await api('pedidos', 'POST', { ...Object.fromEntries(new FormData(f)), itens: Object.entries(carrinho).map(([id, qtd]) => ({ id: Number(id), qtd })) });
        carrinho = {}; guardar(); await carregar();
        abrir(`<h2>Pedido #${p.id}</h2>${pagamento(p)}`); aguardar(p.id);
      } catch (err) { avisar(err.message); f.querySelector('button').disabled = false; }
    };
  },
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-acao]');
  if (!b) return;
  try { await acoes[b.dataset.acao](b.dataset.v); } catch (err) { avisar(err.message); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  try {
    if (f.dataset.form === 'perfil') {
      const dados = Object.fromEntries(new FormData(f));
      const foto = await lerImagem(f.elements.foto);
      delete dados.foto;
      if (foto) dados.novaImagem = foto;
      await api('perfil', 'PUT', dados);
    } else {
      await api(f.dataset.form, 'POST', Object.fromEntries(new FormData(f)));
    }
    fechar(); await carregar(); avisar('Feito!');
  } catch (err) { avisar(err.message); }
});
$('#busca').addEventListener('input', listar);
$('#raridade').addEventListener('change', listar);
$('#ordem').addEventListener('change', listar);
acoes.pedidos = () => { location.href = '/pedidos.html'; };
acoes.conta = () => { location.href = '/conta.html'; };
carregar().catch(e => avisar(e.message));
