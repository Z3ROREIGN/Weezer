let dados, aba = 'Resumo', filtro = '', filtroCat = '';
const ABAS = ['Resumo', 'Preços e estoque', 'Produtos', 'Pedidos', 'Usuários', 'Personalizar'];
const tabela = (cab, linhas) => `<div class="tabela"><table><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${linhas || `<tr><td colspan="${cab.length}">Nada aqui ainda.</td></tr>`}</tbody></table></div>`;
const categorias = () => [...new Set(dados.produtos.map(p => p.categoria))];
const filtrados = () => dados.produtos.filter(p => (!filtroCat || p.categoria === filtroCat) && p.nome.toLowerCase().includes(filtro.toLowerCase()));
const barra = () => `<div class="filtros"><input id="f-nome" type="search" placeholder="Buscar produto" value="${esc(filtro)}">
  <select id="f-cat"><option value="">Todas as categorias</option>${categorias().map(c => `<option ${c === filtroCat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`;

async function carregar() {
  try { dados = await api('admin/dados'); }
  catch (e) { $('#painel').classList.add('oculto'); $('#login').classList.remove('oculto'); return; }
  $('#login').classList.add('oculto'); $('#painel').classList.remove('oculto');
  aplicarMarca(dados.config); desenhar();
}
function desenhar() {
  $('#abas').innerHTML = ABAS.map(a => `<button data-acao="aba" data-v="${a}" class="${a === aba ? 'ativa' : ''}">${a}</button>`).join('');
  $('#conteudo').innerHTML = telas[aba]();
}
const telas = {
  Resumo() {
    const pagos = dados.pedidos.filter(p => p.status === 'pago' || p.status === 'entregue');
    const n = [['Vendas confirmadas', dinheiro(pagos.reduce((s, p) => s + p.total, 0))], ['Aguardando pagamento', dados.pedidos.filter(p => p.status === 'aguardando_pagamento').length], ['Usuários', dados.usuarios.length], ['Produtos', dados.produtos.length], ['Sem preço', dados.produtos.filter(p => !p.preco).length], ['Sem estoque', dados.produtos.filter(p => !p.estoque).length]];
    return `<div class="numeros">${n.map(([t, v]) => `<div>${t}<b>${v}</b></div>`).join('')}</div><p class="suave">Para começar a vender: 1) em <b>Preços e estoque</b>, preencha os valores; 2) em <b>Personalizar</b>, coloque sua chave Pix e WhatsApp.</p>`;
  },
  'Preços e estoque'() {
    return `${barra()}<div class="card"><b>Aplicar a todos os ${filtrados().length} produtos filtrados</b><div class="filtros"><input id="m-preco" type="number" min="0" step="0.01" placeholder="Preço (R$)"><input id="m-estoque" type="number" min="0" step="1" placeholder="Estoque"><button data-acao="massa">Preencher</button></div><p>Depois de preencher ou editar, clique em Salvar. Salve antes de trocar o filtro.</p></div><p><button data-acao="lote">Salvar alterações</button></p>${tabela(['Produto', 'Categoria', 'Preço (R$)', 'Estoque'], filtrados().map(p => `<tr data-id="${p.id}"><td>${esc(p.nome)}</td><td>${esc(p.categoria)}</td><td><input class="preco-in" type="number" min="0" step="0.01" value="${p.preco}" data-o="${p.preco}" aria-label="Preço"></td><td><input class="estoque-in" type="number" min="0" step="1" value="${p.estoque}" data-o="${p.estoque}" aria-label="Estoque"></td></tr>`).join(''))}`;
  },
  Produtos() {
    return `${barra()}<p class="entre"><button data-acao="novo">Criar produto</button><button class="sec" data-acao="importar">Adicionar vários de uma vez</button></p>${tabela(['Produto', 'Categoria', 'Preço', 'Estoque', 'Situação', ''], filtrados().map(p => `<tr><td>${p.destaque ? '★ ' : ''}${esc(p.nome)}</td><td>${esc(p.categoria)}</td><td>${dinheiro(p.preco)}</td><td>${p.estoque}</td><td>${p.ativo ? 'Visível' : 'Oculto'}</td><td><button class="sec" data-acao="editar" data-v="${p.id}">Editar</button> <button class="perigo" data-acao="excluir" data-v="${p.id}">Excluir</button></td></tr>`).join(''))}`;
  },
  Pedidos() {
    return tabela(['#', 'Cliente / Roblox', 'Itens', 'Total', 'Status'], dados.pedidos.map(p => `<tr><td>${p.id}<br><small class="suave">${data(p.criadoEm)}</small></td><td>${esc(p.usuario)}<br>${esc(p.roblox)}</td><td>${p.itens.map(i => `${i.qtd}× ${esc(i.nome)}`).join('<br>')}<br><button class="sec" data-acao="chat" data-v="${p.id}">Chat (${(p.chat || []).length})</button></td><td>${dinheiro(p.total)}</td><td><select data-pedido="${p.id}" ${p.status === 'cancelado' ? 'disabled' : ''}>${Object.entries(NOMES_STATUS).map(([k, v]) => `<option value="${k}" ${k === p.status ? 'selected' : ''}>${v}</option>`).join('')}</select></td></tr>`).join(''));
  },
  'Usuários'() {
    return tabela(['Usuário', 'Nick Roblox', 'Cadastro', 'Pedidos', 'Perfil', 'Ações'], dados.usuarios.map(u => `<tr><td>${esc(u.usuario)}</td><td>${esc(u.roblox)}</td><td>${data(u.criadoEm)}</td><td>${u.pedidos}</td><td>${u.admin ? 'Admin' : 'Cliente'}${u.bloqueado ? ' (bloqueado)' : ''}</td><td><button class="sec" data-acao="bloquear" data-v="${u.id}">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button> <button class="sec" data-acao="promover" data-v="${u.id}">${u.admin ? 'Tirar admin' : 'Tornar admin'}</button> <button class="sec" data-acao="redefinir" data-v="${u.id}">Nova senha</button></td></tr>`).join(''));
  },
  Personalizar() {
    const c = dados.config, campo = (rotulo, nome, extra = '') => `<label>${rotulo}<input name="${nome}" value="${esc(c[nome])}" ${extra}></label>`;
    return `<form data-form="config" class="card">${campo('Nome da loja', 'nome', 'required maxlength="30"')}${campo('Frase principal', 'slogan')}${campo('Aviso', 'aviso')}<label>Cor principal<input type="color" name="cor" value="${esc(c.cor)}"></label><label>Trocar logo (PNG, JPG ou WEBP até 2 MB)<input type="file" name="arquivo" accept="image/png,image/jpeg,image/webp"></label><label class="linha"><input type="checkbox" name="removerLogo"> Voltar para a logo original</label>${campo('Chave Pix', 'pixChave')}${campo('Nome do recebedor do Pix', 'pixNome')}${campo('WhatsApp com DDI e DDD (ex.: 5511999999999)', 'whatsapp')}${campo('Link do Discord', 'discord', 'placeholder="https://discord.gg/..."')}<label>Instruções de pagamento<textarea name="instrucoes" rows="3">${esc(c.instrucoes)}</textarea></label><button>Salvar</button></form>`;
  },
};
function formProduto(p) {
  abrir(`<h2>${p.id ? 'Editar' : 'Criar'} produto</h2><form data-form="produto" data-id="${p.id || ''}"><label>Nome<input name="nome" required maxlength="80" value="${esc(p.nome)}"></label><label>Categoria<input name="categoria" required list="cats" value="${esc(p.categoria)}"></label><datalist id="cats">${categorias().map(c => `<option value="${esc(c)}">`).join('')}</datalist><label>Raridade<select name="raridade">${['A definir', 'Comum', 'Raro', 'Épico', 'Lendário', 'Mítico', 'Secreto', 'Divino'].map(r => `<option ${r === p.raridade ? 'selected' : ''}>${r}</option>`).join('')}</select></label><label>Descrição<textarea name="descricao" rows="3" maxlength="600">${esc(p.descricao)}</textarea></label><label>Preço (R$)<input name="preco" type="number" min="0" step="0.01" required value="${p.preco ?? 0}"></label><label>Estoque<input name="estoque" type="number" min="0" step="1" required value="${p.estoque ?? 0}"></label><label>Foto do produto<input type="file" name="arquivo" accept="image/png,image/jpeg,image/webp"></label>${p.imagem ? '<label class="linha"><input type="checkbox" name="removerImagem"> Remover foto atual</label>' : ''}<label class="linha"><input type="checkbox" name="ativo" ${p.ativo !== false ? 'checked' : ''}> Visível na loja</label><label class="linha"><input type="checkbox" name="destaque" ${p.destaque ? 'checked' : ''}> Destaque</label><label>Entrega<select name="entrega"><option value="manual">Manual (chat com o vendedor)</option><option value="auto" ${p.entrega === 'auto' ? 'selected' : ''}>Automática (envia a conta)</option></select></label><label>Adicionar contas, uma por linha (${(p.contas || []).length} no estoque)<textarea name="novasContas" rows="5" placeholder="login: x  senha: y"></textarea></label><label class="linha"><input type="checkbox" name="limparContas"> Apagar as contas que estão no estoque</label><button>Salvar produto</button></form>`);
}
const usuarioPorId = v => dados.usuarios.find(u => u.id === Number(v));
async function mudarUsuario(id, corpo) {
  const r = await api('admin/usuarios/' + id, 'PUT', corpo); await carregar();
  if (r.novaSenha) abrir(`<h2>Nova senha</h2><p>Envie ao cliente. Ela não será mostrada de novo:</p><p><b>${esc(r.novaSenha)}</b></p>`);
}
const acoes = {
  fechar, chat: abrirChat, aba: v => { aba = v; desenhar(); }, novo: () => formProduto({}), editar: v => formProduto(dados.produtos.find(p => p.id === Number(v))),
  excluir: async v => { if (confirm('Excluir este produto?')) { await api('admin/produtos/' + v, 'DELETE'); await carregar(); } },
  importar: () => abrir(`<h2>Adicionar vários</h2><form data-form="importar"><label>Categoria<input name="categoria" required></label><label>Um nome por linha<textarea name="nomes" rows="10" required></textarea></label><button>Adicionar</button></form>`),
  massa: () => { for (const [origem, alvo] of [['#m-preco', '.preco-in'], ['#m-estoque', '.estoque-in']]) { const v = $(origem).value; if (v !== '') document.querySelectorAll(alvo).forEach(i => { i.value = v; }); } avisar('Preenchido. Clique em Salvar alterações.'); },
  lote: async () => {
    const alteracoes = [...document.querySelectorAll('tr[data-id]')].flatMap(tr => { const p = tr.querySelector('.preco-in'), e = tr.querySelector('.estoque-in'); return p.value !== p.dataset.o || e.value !== e.dataset.o ? [{ id: tr.dataset.id, preco: p.value, estoque: e.value }] : []; });
    if (!alteracoes.length) return avisar('Nenhuma alteração.');
    const r = await api('admin/lote', 'POST', { alteracoes }); await carregar(); avisar(`${r.total} produto(s) salvos.`);
  },
  bloquear: v => mudarUsuario(v, { bloqueado: !usuarioPorId(v).bloqueado }),
  promover: async v => { if (confirm('Alterar o acesso de administrador?')) await mudarUsuario(v, { admin: !usuarioPorId(v).admin }); },
  redefinir: async v => { if (confirm('Gerar nova senha para este usuário?')) await mudarUsuario(v, { redefinirSenha: true }); },
};
document.addEventListener('click', async e => { const b = e.target.closest('[data-acao]'); if (!b) return; try { await acoes[b.dataset.acao](b.dataset.v); } catch (err) { avisar(err.message); } });
document.addEventListener('change', async e => {
  if (e.target.id === 'f-cat') { filtroCat = e.target.value; desenhar(); }
  if (e.target.dataset.pedido) { try { if (e.target.value !== 'cancelado' || confirm('Cancelar o pedido?')) await api('admin/pedidos/' + e.target.dataset.pedido, 'PUT', { status: e.target.value }); } catch (err) { avisar(err.message); } await carregar(); }
});
document.addEventListener('input', e => { if (e.target.id !== 'f-nome') return; filtro = e.target.value; desenhar(); const i = $('#f-nome'); i.focus(); i.setSelectionRange(filtro.length, filtro.length); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, c = Object.fromEntries(new FormData(f));
  try {
    if (f.id === 'login') { await api('login', 'POST', c); f.reset(); await carregar(); if (!dados) avisar('Essa conta não é de administrador.'); return; }
    const img = f.elements.arquivo ? await lerImagem(f.elements.arquivo) : null; delete c.arquivo;
    if (f.dataset.form === 'config') await api('admin/config', 'PUT', { ...c, novaLogo: img });
    if (f.dataset.form === 'importar') await api('admin/importar', 'POST', c);
    if (f.dataset.form === 'produto') await api('admin/produtos' + (f.dataset.id ? '/' + f.dataset.id : ''), f.dataset.id ? 'PUT' : 'POST', { ...c, novaImagem: img });
    fechar(); await carregar(); avisar('Salvo!');
  } catch (err) { avisar(err.message); }
});
carregar();
