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
    return `<form data-form="config" class="card">${campo('Nome da loja', 'nome', 'required maxlength="30"')}${campo('Frase principal', 'slogan')}${campo('Aviso', 'aviso')}<label>Cor principal<input type="color" name="cor" value="${esc(c.cor)}"></label><label>Trocar logo (PNG, JPG ou WEBP até 2 MB)<input type="file" name="arquivo" accept="image/png,image/jpeg,image/webp"></label><label class="linha"><input type="checkbox" name="removerLogo"> Voltar para a logo original</label><label class="linha"><input type="checkbox" name="manutencao" ${c.manutencao ? 'checked' : ''}> Modo manutenção (bloqueia novos pedidos)</label>${campo('Chave Pix', 'pixChave')}${campo('Nome do recebedor do Pix', 'pixNome')}${campo('WhatsApp com DDI e DDD (ex.: 5511999999999)', 'whatsapp')}${campo('Link do Discord', 'discord', 'placeholder="https://discord.gg/..."')}<label>Instruções de pagamento<textarea name="instrucoes" rows="3">${esc(c.instrucoes)}</textarea></label><button>Salvar</button></form>`;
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
    if (f.dataset.form === 'cupom') await api('admin/cupons', 'POST', c);
    if (f.dataset.form === 'nota') await api('admin/nota/' + f.dataset.id, 'PUT', c);
    const img = f.elements.arquivo ? await lerImagem(f.elements.arquivo) : null; delete c.arquivo;
    if (f.dataset.form === 'config') await api('admin/config', 'PUT', { ...c, novaLogo: img });
    if (f.dataset.form === 'importar') await api('admin/importar', 'POST', c);
    if (f.dataset.form === 'produto') await api('admin/produtos' + (f.dataset.id ? '/' + f.dataset.id : ''), f.dataset.id ? 'PUT' : 'POST', { ...c, novaImagem: img });
    fechar(); await carregar(); avisar('Salvo!');
  } catch (err) { avisar(err.message); }
});
// ===== Funções extras =====
ABAS.splice(4, 0, 'Cupons'); ABAS.push('Ferramentas');
let busca = '', situacao = '';
const pago = p => p.status === 'pago' || p.status === 'entregue';
const soma = l => l.reduce((s, p) => s + p.total, 0);
const numeros = n => `<div class="numeros">${n.map(([t, v]) => `<div>${t}<b>${v}</b></div>`).join('')}</div>`;
const marcados = () => [...document.querySelectorAll('.sel:checked')].map(i => i.value);
function grafico() {
  const dias = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
  const v = dias.map(d => soma(dados.pedidos.filter(p => pago(p) && new Date(p.criadoEm).toDateString() === d.toDateString())));
  const max = Math.max(...v, 1);
  return `<div class="card"><b>Vendas nos últimos 14 dias</b><svg class="grafico" viewBox="0 0 280 100" role="img" aria-label="Vendas por dia">${v.map((x, i) => { const h = x / max * 80 + 2; return `<rect x="${i * 20 + 3}" y="${84 - h}" width="14" height="${h}"><title>${dinheiro(x)}</title></rect><text x="${i * 20 + 10}" y="96">${dias[i].getDate()}</text>`; }).join('')}</svg></div>`;
}
telas.Resumo = () => {
  const ok = dados.pedidos.filter(pago), hoje = ok.filter(p => new Date(p.criadoEm).toDateString() === new Date().toDateString());
  const top = {}; ok.forEach(p => p.itens.forEach(i => { top[i.nome] = (top[i.nome] || 0) + i.qtd; }));
  const lista = (t, l) => `<div class="card"><b>${t}</b>${l.join('') || '<p>Nada ainda.</p>'}</div>`;
  return numeros([['Vendas hoje', dinheiro(soma(hoje))], ['Vendas no total', dinheiro(soma(ok))], ['Ticket médio', dinheiro(ok.length ? soma(ok) / ok.length : 0)], ['A entregar', dados.pedidos.filter(p => p.status === 'pago').length], ['Aguardando Pix', dados.pedidos.filter(p => p.status === 'aguardando_pagamento').length], ['Clientes', dados.usuarios.length]])
    + grafico() + `<div class="duas">${lista('Mais vendidos', Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, q]) => `<p>${q}× ${esc(n)}</p>`))}${lista('Estoque baixo', dados.produtos.filter(p => p.ativo && p.preco && p.estoque < 3).slice(0, 8).map(p => `<p>${esc(p.nome)}: ${p.estoque}</p>`))}</div>`;
};
telas.Produtos = () => `${barra()}<p class="entre"><button data-acao="novo">Criar produto</button><button class="sec" data-acao="importar">Adicionar vários</button></p>
  <div class="card"><b>Com os selecionados</b><p class="entre">${[['mostrar', 'Mostrar'], ['ocultar', 'Ocultar'], ['destacar', 'Destacar'], ['comum', 'Tirar destaque'], ['duplicar', 'Duplicar'], ['preco', 'Reajustar preço %'], ['excluir', 'Excluir']].map(([v, t]) => `<button class="${v === 'excluir' ? 'perigo' : 'sec'}" data-acao="varios" data-v="${v}">${t}</button>`).join('')}</p></div>
  ${tabela(['<input type="checkbox" id="todos" aria-label="Selecionar todos">', 'Produto', 'Categoria', 'Preço', 'Estoque', 'Situação', ''], filtrados().map(p => `<tr><td><input type="checkbox" class="sel" value="${p.id}" aria-label="Selecionar"></td><td>${p.destaque ? '★ ' : ''}${esc(p.nome)}</td><td>${esc(p.categoria)}</td><td>${dinheiro(p.preco)}</td><td>${p.estoque}</td><td>${p.ativo ? 'Visível' : 'Oculto'}</td><td><button class="sec" data-acao="editar" data-v="${p.id}">Editar</button></td></tr>`).join(''))}`;
const pedidosVisiveis = () => dados.pedidos.filter(p => (!situacao || p.status === situacao) && `${p.id} ${p.usuario} ${p.roblox} ${p.itens.map(i => i.nome).join(' ')}`.toLowerCase().includes(busca.toLowerCase()));
const base = telas.Pedidos;
telas.Pedidos = () => {
  const todos = dados.pedidos; dados.pedidos = pedidosVisiveis(); const t = base(); dados.pedidos = todos;
  return `<div class="filtros"><input id="busca-pedido" type="search" placeholder="Pedido, cliente, nick ou item" value="${esc(busca)}"><select id="situacao"><option value="">Todos os status</option>${Object.entries(NOMES_STATUS).map(([k, v]) => `<option value="${k}" ${k === situacao ? 'selected' : ''}>${v}</option>`).join('')}</select><button data-acao="csvPedidos">Exportar CSV</button></div>${t}
  <div class="card"><b>Anotações internas</b>${pedidosVisiveis().slice(0, 30).map(p => `<p class="entre"><span>#${p.id} ${esc(p.nota || 'sem anotação')}${p.cupom ? ` (cupom ${esc(p.cupom)})` : ''}</span><button class="sec" data-acao="nota" data-v="${p.id}">Anotar</button></p>`).join('')}</div>`;
};
telas.Cupons = () => `<form data-form="cupom" class="card"><b>Criar cupom</b><label>Código<input name="codigo" required maxlength="20"></label><label>Desconto (%)<input name="pct" type="number" min="1" max="90" required></label><label>Limite de usos (0 = sem limite)<input name="limite" type="number" min="0" value="0"></label><button>Criar cupom</button></form>
  ${tabela(['Código', 'Desconto', 'Usos', ''], dados.cupons.map(c => `<tr><td>${esc(c.codigo)}</td><td>${c.pct}%</td><td>${c.usos}${c.limite ? '/' + c.limite : ''}</td><td><button class="perigo" data-acao="tirarCupom" data-v="${esc(c.codigo)}">Excluir</button></td></tr>`).join(''))}`;
telas.Ferramentas = () => `<div class="card"><b>Exportar dados</b><p class="entre"><button data-acao="csvProdutos">Produtos (CSV)</button><button data-acao="csvClientes">Clientes (CSV)</button><button class="sec" data-acao="backup">Cópia de segurança</button><button class="sec" data-acao="atualizar">Atualizar dados</button></p></div>
  <h3>Registro de ações</h3>${tabela(['Quando', 'Quem', 'Ação'], dados.logs.map(l => `<tr><td>${data(l.em)}</td><td>${esc(l.quem)}</td><td>${esc(l.acao)}</td></tr>`).join(''))}`;
function baixar(nome, texto) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto])); a.download = nome; a.click(); URL.revokeObjectURL(a.href); }
const csv = (nome, linhas) => baixar(nome, '\ufeff' + linhas.map(l => l.map(v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`).join(';')).join('\n'));
const ferramentas = telas.Ferramentas;
telas.Ferramentas = () => ferramentas() + `<h3>Avaliações</h3>${tabela(['Cliente', 'Nota', 'Comentário', ''], dados.avaliacoes.map(a => `<tr><td>${esc(a.quem)}</td><td>${a.nota}</td><td>${esc(a.texto)}</td><td><button class="perigo" data-acao="tirarAvaliacao" data-v="${a.id}">Excluir</button></td></tr>`).join(''))}`;
const resumo = telas.Resumo;
telas.Resumo = () => { const n = dados.pedidos.filter(p => p.status === 'pago' && Date.now() - new Date(p.pagoEm || p.criadoEm) > 72 * 36e5).length; return (n ? `<div class="card"><b>⚠ ${n} pedido(s) passaram do prazo de 72 horas.</b></div>` : '') + resumo(); };
Object.assign(acoes, {
  tirarAvaliacao: async id => { if (confirm('Excluir avaliação?')) { await api('admin/avaliacao-excluir', 'POST', { id }); await carregar(); } },
  varios: async acao => {
    const ids = marcados(); if (!ids.length) return avisar('Selecione ao menos um produto.');
    let pct; if (acao === 'preco') { pct = prompt('Percentual (ex.: 10 ou -15)'); if (!pct) return; }
    if (acao === 'excluir' && !confirm(`Excluir ${ids.length} produto(s)?`)) return;
    const r = await api('admin/massa', 'POST', { acao, ids, pct }); await carregar(); avisar(`${r.total} produto(s) alterados.`);
  },
  nota: v => abrir(`<h2>Anotação do pedido #${v}</h2><form data-form="nota" data-id="${v}"><textarea name="nota" rows="4" maxlength="300">${esc(dados.pedidos.find(p => p.id === Number(v)).nota)}</textarea><button>Salvar</button></form>`),
  tirarCupom: async codigo => { if (confirm('Excluir cupom?')) { await api('admin/cupons-excluir', 'POST', { codigo }); await carregar(); } },
  csvPedidos: () => csv('pedidos.csv', [['Pedido', 'Data', 'Cliente', 'Roblox', 'Total', 'Status'], ...pedidosVisiveis().map(p => [p.id, data(p.criadoEm), p.usuario, p.roblox, p.total, NOMES_STATUS[p.status]])]),
  csvProdutos: () => csv('produtos.csv', [['Nome', 'Categoria', 'Raridade', 'Preço', 'Estoque'], ...dados.produtos.map(p => [p.nome, p.categoria, p.raridade, p.preco, p.estoque])]),
  csvClientes: () => csv('clientes.csv', [['Usuário', 'Roblox', 'Pedidos'], ...dados.usuarios.map(u => [u.usuario, u.roblox, u.pedidos])]),
  backup: () => baixar('weezer-copia.json', JSON.stringify(dados)),
  atualizar: async () => { await carregar(); avisar('Atualizado.'); },
});
document.addEventListener('change', e => {
  if (e.target.id === 'todos') document.querySelectorAll('.sel').forEach(i => { i.checked = e.target.checked; });
  if (e.target.id === 'situacao') { situacao = e.target.value; desenhar(); }
  if (e.target.id === 'busca-pedido') { busca = e.target.value; desenhar(); }
});

carregar();
