const PG = document.body.dataset.pg, ID = Number(new URLSearchParams(location.search).get('id'));
const ler = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch { return v; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let perfil = {}, loja, carrinho = ler('carrinho', {}), favs = ler('favoritos', []), pedidos = [], filtro = '', assinatura = '';
const main = () => $('#pagina');
const prod = id => loja.produtos.find(p => p.id === Number(id));
const itensCarrinho = () => Object.entries(carrinho).map(([id, q]) => [prod(id), q]).filter(([p]) => p);
const total = () => itensCarrinho().reduce((s, [p, q]) => s + p.preco * q, 0);
const vazio = (t, link = '/', r = 'Ver catálogo') => `<div class="painel centro"><p>${t}</p><a class="hero-cta" href="${link}">${r}</a></div>`;
const botao = (a, t, v = '', c = '') => `<button type="button" class="${c}" data-acao="${a}" data-v="${esc(v)}">${t}</button>`;
const card = p => `<article class="card">${foto(p)}<h3><a href="/produto.html?id=${p.id}">${esc(p.nome)}</a></h3><span class="preco">${p.preco > 0 ? dinheiro(p.preco) : 'Em breve'}</span></article>`;
const grade = l => `<div class="grade">${l.map(card).join('')}</div>`;
const passos = n => `<ol class="etapas">${['Carrinho', 'Dados', 'Pix', 'Entrega'].map((t, i) => `<li class="${i <= n ? 'feito' : ''}">${t}</li>`).join('')}</ol>`;
const login = () => `<form data-form="login" class="painel estreito"><h2>Entre para continuar</h2><label>Usuário<input name="usuario" required></label><label>Senha<input name="senha" type="password" required></label><button>Entrar</button><p><a href="/">Criar conta na página inicial</a></p></form>`;
const texto = (titulo, blocos) => `<article class="painel doc"><h1>${titulo}</h1>${blocos.map(([h, t], i) => `<section id="s${i}"><h2>${i + 1}. ${h}</h2><p>${t}</p></section>`).join('')}</article>`;
const FAQ = [['Como recebo o que comprei?', 'Depois da confirmação do Pix, abra o pedido. Os dados da entrega aparecem lá ou o vendedor combina pelo chat.'], ['Quanto tempo leva?', 'A entrega pode levar até 72 horas após a confirmação do pagamento.'], ['Paguei e o pedido não mudou.', 'Abra o pedido e use “Já paguei”. Se continuar, fale com a loja e informe o número do pedido.'], ['A loja pede a senha do Roblox?', 'Não. Nunca envie sua senha do Roblox, nem pelo chat.'], ['Posso usar cupom?', 'Sim, informe o código no checkout.']];

const paginas = {
  produto() {
    const p = prod(ID); if (!p) return vazio('Produto não encontrado.');
    document.title = p.nome;
    const vistos = [p.id, ...ler('vistos', []).filter(i => i !== p.id)].slice(0, 5); gravar('vistos', vistos);
    const ok = p.preco > 0 && p.estoque > 0;
    const rel = loja.produtos.filter(x => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
    const rec = vistos.slice(1).map(prod).filter(Boolean);
    return `<nav class="trilha"><a href="/">Início</a> › ${esc(p.categoria)} › ${esc(p.nome)}</nav>
    <section class="painel produto">${foto(p)}<div><span class="tag ${esc(p.raridade.split(' ')[0])}">${esc(p.raridade)}</span><h1>${esc(p.nome)}</h1><p>${esc(p.descricao)}</p>
    <p class="valor">${p.preco > 0 ? dinheiro(p.preco) : 'Em breve'}</p><p>${p.estoque > 0 ? `${p.estoque} em estoque` : 'Sem estoque'}</p>
    ${ok ? `<label>Quantidade<input id="qtd" type="number" min="1" max="${p.estoque}" value="1"></label><p class="linha-b">${botao('comprar', 'Comprar agora', p.id)}${botao('adicionar', 'Pôr no carrinho', p.id, 'sec')}</p>` : ''}
    <p class="linha-b">${botao('favorito', favs.includes(p.id) ? '♥ Favorito' : '♡ Favoritar', p.id, 'sec')}${botao('compartilhar', 'Copiar link', '', 'sec')}</p>
    <p class="prazo">A entrega pode levar até 72 horas após a confirmação do pagamento.</p><ul class="garantias"><li>Pagamento por Pix</li><li>Chat do pedido após o pagamento</li><li><a href="/reembolso.html">Política de reembolso</a></li></ul></div></section>
    <section class="painel"><h2>Avaliações de compradores</h2>${(p.avaliacoes || []).map(a => `<p><span class="estrelas">${'★'.repeat(a.nota)}${'☆'.repeat(5 - a.nota)}</span> <b>${esc(a.quem)}</b><br>${esc(a.texto)}</p>`).join('') || '<p>Ainda não há avaliações.</p>'}
    ${loja.usuario ? `<form data-form="avaliar"><label>Nota<select name="nota">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></label><label>Comentário<textarea name="texto" maxlength="300" required></textarea></label><button>Avaliar (só quem recebeu)</button></form>` : ''}</section>
    ${rel.length ? `<h2>Relacionados</h2>${grade(rel)}` : ''}${rec.length ? `<h2>Vistos recentemente</h2>${grade(rec)}` : ''}`;
  },
  carrinho() {
    const l = itensCarrinho(); if (!l.length) return vazio('Seu carrinho está vazio.');
    return `${passos(0)}<div class="colunas"><section class="painel"><h1>Carrinho</h1>${l.map(([p, q]) => `<div class="item entre"><a href="/produto.html?id=${p.id}">${esc(p.nome)}</a><span class="linha-b">${botao('menos', '−', p.id, 'sec')}<b>${q}</b>${botao('mais', '+', p.id, 'sec')}${botao('remover', 'Remover', p.id, 'perigo')}</span><b>${dinheiro(p.preco * q)}</b></div>`).join('')}${botao('limpar', 'Esvaziar carrinho', '', 'sec')}</section>
    <aside class="painel"><h2>Resumo</h2><p class="valor">${dinheiro(total())}</p><a class="hero-cta" href="/checkout.html">Ir para o checkout</a><p><a href="/">Continuar comprando</a></p></aside></div>`;
  },
  checkout() {
    if (!loja.usuario) return login();
    const l = itensCarrinho(); if (!l.length) return vazio('Seu carrinho está vazio.');
    return `${passos(1)}<div class="colunas"><form id="pagar" class="painel"><h1>Checkout seguro</h1><p>Entrega para o nick <b>${esc(loja.usuario.roblox || loja.usuario.usuario)}</b></p>
    <label>Nome de quem vai pagar<input name="nome" required minlength="3" autocomplete="name"></label><label>CPF ${perfil.cpfMascarado ? `(salvo: ${esc(perfil.cpfMascarado)}, deixe vazio para usar)` : ''}<input name="cpf" id="cpf" ${perfil.cpfMascarado ? '' : 'required'} inputmode="numeric" maxlength="14" placeholder="000.000.000-00"></label><label>Cupom (opcional)<input name="cupom" maxlength="20"></label>
    <label class="linha"><input type="checkbox" name="termos" required> <span>Li e aceito os <a href="/termos.html" target="_blank">Termos de uso</a>, a <a href="/privacidade.html" target="_blank">Privacidade</a> e o <a href="/reembolso.html" target="_blank">Reembolso</a></span></label><p class="prazo">A entrega pode levar até 72 horas após a confirmação do pagamento.</p><button>Gerar Pix</button></form>
    <aside class="painel"><h2>Seu pedido</h2>${l.map(([p, q]) => `<p class="entre"><span>${q}× ${esc(p.nome)}</span><span>${dinheiro(p.preco * q)}</span></p>`).join('')}<p class="valor">${dinheiro(total())}</p><small>O cupom é aplicado ao gerar o Pix.</small></aside></div>`;
  },
  pedidos() {
    if (!loja.usuario) return login();
    const l = pedidos.filter(p => !filtro || p.status === filtro);
    return `<section class="painel"><h1>Meus pedidos</h1><p class="linha-b">${botao('filtrar', 'Todos', '', filtro ? 'sec' : '')}${Object.entries(NOMES_STATUS).map(([k, v]) => botao('filtrar', v, k, filtro === k ? '' : 'sec')).join('')}</p></section>
    ${l.map(p => `<a class="painel pedido" href="/pedido.html?id=${p.id}"><b>Pedido #${p.id}</b><span class="selo ${p.status}">${NOMES_STATUS[p.status]}</span><span>${p.itens.map(i => `${i.qtd}× ${esc(i.nome)}`).join(', ')}</span><small>${data(p.criadoEm)}</small><b>${dinheiro(p.total)}</b></a>`).join('') || vazio('Nenhum pedido aqui.')}`;
  },
  pedido() {
    if (!loja.usuario) return login();
    const p = pedidos.find(x => x.id === ID); if (!p) return vazio('Pedido não encontrado.', '/pedidos.html', 'Meus pedidos');
    const pago = p.status === 'pago' || p.status === 'entregue', aguarda = p.status === 'aguardando_pagamento';
    return `${p.status === 'cancelado' ? '' : passos(pago ? 3 : 2)}<div class="colunas"><section class="painel"><h1>Pedido #${p.id}</h1><span class="selo ${p.status}">${NOMES_STATUS[p.status]}</span><p>${data(p.criadoEm)}</p>${p.status === 'pago' ? `<p class="prazo">Entrega prevista até <b>${data(new Date(new Date(p.pagoEm || p.criadoEm).getTime() + 72 * 36e5))}</b></p>` : ''}
    ${p.itens.map(i => `<p><b>${i.qtd}× ${esc(i.nome)}</b>${(i.contas || []).map(c => `<br><code>${esc(c)}</code> ${botao('copiar', 'Copiar', c, 'sec')}`).join('')}</p>`).join('')}<p class="valor">${dinheiro(p.total)}</p>
    ${aguarda && p.pix ? `<img class="qr" src="${esc(p.pix.qr)}" alt="QR Code Pix"><textarea readonly rows="4">${esc(p.pix.copia)}</textarea><p class="linha-b">${botao('copiar', 'Copiar Pix', p.pix.copia)}${botao('verificar', 'Já paguei', p.id, 'sec')}</p>` : ''}
    <p class="linha-b">${botao('imprimir', 'Imprimir comprovante', '', 'sec')}${botao('repetir', 'Comprar de novo', p.id, 'sec')}</p></section>
    <section class="painel chat"><header><b>Atendimento ${esc(loja.config.nome)}</b><small>Pedido #${p.id}</small></header><div id="msgs"></div>${pago ? `<p class="linha-b">${['Olá! Quando posso receber?', 'Já estou no jogo.', 'Preciso de ajuda.'].map(t => botao('rapida', t, t, 'sec')).join('')}</p><form id="chat"><input name="texto" maxlength="500" required autocomplete="off" placeholder="Escreva sua mensagem" aria-label="Mensagem"><button>Enviar</button></form><small>Nunca envie sua senha pelo chat.</small>` : '<p>O chat abre depois do pagamento.</p>'}</section></div>`;
  },
  favoritos() { const l = favs.map(prod).filter(Boolean); return l.length ? `<h1>Favoritos</h1>${grade(l)}` : vazio('Você ainda não tem favoritos.'); },
  conta() {
    if (!loja.usuario) return login();
    const pagos = pedidos.filter(p => p.status === 'pago' || p.status === 'entregue');
    return `<section class="painel"><h1>Olá, ${esc(loja.usuario.usuario)}</h1><div class="numeros"><div>Pedidos<b>${pedidos.length}</b></div><div>Total comprado<b>${dinheiro(pagos.reduce((s, p) => s + p.total, 0))}</b></div><div>Favoritos<b>${favs.length}</b></div></div></section>
    <form data-form="perfil" class="painel estreito"><h2>Meu perfil</h2>${perfil.avatar ? `<img class="perfil-avatar" src="${esc(perfil.avatar)}" alt="Foto do perfil">` : ''}<label>Foto<input name="foto" type="file" accept="image/png,image/jpeg,image/webp"></label><label>Nome de exibição<input name="nome" required minlength="2" maxlength="60" value="${esc(perfil.nome)}"></label><label>Descrição<textarea name="descricao" maxlength="240">${esc(perfil.descricao)}</textarea></label><label>Data de nascimento<input name="nascimento" type="date" value="${esc(perfil.nascimento)}"></label><label>CPF para pagamentos ${perfil.cpfMascarado ? `(salvo: ${esc(perfil.cpfMascarado)})` : ''}<input name="cpf" id="cpf" inputmode="numeric" maxlength="14"></label><button>Salvar perfil</button></form>
    <form data-form="senha" class="painel estreito"><h2>Trocar senha</h2><label>Senha atual<input name="atual" type="password" required></label><label>Nova senha<input name="nova" type="password" minlength="8" required></label><button>Salvar</button></form>${botao('sair', 'Sair da conta', '', 'perigo')}`;
  },
  termos: () => texto('Termos de uso', [['Sobre a loja', 'Esta é uma loja independente, sem vínculo com a Roblox Corporation ou com os criadores de Anime Pixel Legends.'], ['Conta', 'Você é responsável pela sua senha na loja e por informar o nick correto. Menores de 18 anos precisam da autorização de um responsável para comprar.'], ['Pedidos e preços', 'O pedido vale após a confirmação do Pix. Preços e estoque podem mudar antes da compra.'], ['Entrega', 'A entrega é feita pela página do pedido ou combinada pelo chat e pode levar até 72 horas após a confirmação do pagamento.'], ['Reembolso', 'Não fazemos reembolso quando o produto não apresenta problema, salvo os direitos garantidos por lei.'], ['Riscos do jogo', 'As regras do Roblox e do jogo podem restringir a troca ou venda de itens e contas. Atualizações do jogo podem alterar os itens.'], ['Conduta', 'Fraudes, abuso no chat ou uso de dados de terceiros podem levar ao bloqueio da conta.']]),
  privacidade: () => texto('Política de privacidade', [['Dados coletados', 'Usuário, nick do Roblox, foto, descrição, data de nascimento e CPF salvos no perfil, pedidos, mensagens do chat e, no pagamento, nome e CPF do pagador.'], ['Uso', 'Os dados servem para processar o pagamento, entregar o pedido e dar suporte.'], ['Compartilhamento', 'Os dados de pagamento vão para o provedor do Pix.'], ['Seus direitos', 'Pela LGPD, você pode pedir acesso, correção ou exclusão dos seus dados falando com a loja.'], ['No navegador', 'Carrinho, favoritos e vistos recentemente ficam salvos no seu aparelho.']]),
  reembolso: () => texto('Trocas e reembolso', [['Regra da loja', 'Não fazemos reembolso quando o produto é entregue corretamente e sem problema, salvo os direitos garantidos por lei.'], ['Arrependimento', 'Em compras pela internet, o art. 49 do Código de Defesa do Consumidor prevê prazo de 7 dias para desistência.'], ['Problemas na entrega', 'Se o item não for entregue ou vier diferente, abra o chat do pedido ou fale com a loja.'], ['Como pedir', 'Informe o número do pedido e o motivo. A devolução é feita pelo mesmo meio de pagamento.']]),
  'como-comprar': () => texto('Como comprar', [['Escolha', 'Abra o produto e adicione ao carrinho.'], ['Identifique-se', 'Entre ou crie sua conta com o nick do Roblox.'], ['Pague', 'Aceite os termos e gere o Pix.'], ['Receba', 'Acompanhe a entrega e converse com o vendedor na página do pedido.']]),
  contato: () => { const c = loja.config; return `<section class="painel doc"><h1>Contato</h1><p>Informe o número do pedido para agilizar o atendimento.</p><p class="linha-b">${c.whatsapp ? `<a class="hero-cta" href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}">WhatsApp</a>` : ''}<a class="hero-cta" href="/pedidos.html">Chat de um pedido</a></p>${c.discord ? `<p>Discord: ${esc(c.discord)}</p>` : ''}</section>`; },
  ajuda: () => `<section class="painel doc"><h1>Central de ajuda</h1><input id="busca-faq" type="search" placeholder="Buscar dúvida" aria-label="Buscar dúvida">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}${loja.config.whatsapp ? `<p><a class="hero-cta" href="https://wa.me/${esc(loja.config.whatsapp.replace(/\D/g, ''))}">Falar no WhatsApp</a></p>` : ''}</section>`,
};
function topo() {
  const n = Object.values(carrinho).reduce((a, b) => a + b, 0);
  $('#menu').innerHTML = [['/', 'Início'], ['/favoritos.html', 'Favoritos'], ['/pedidos.html', 'Pedidos'], ['/conta.html', 'Conta'], ['/carrinho.html', `Carrinho (${n})`]].map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
}
function desenhar() { topo(); assinatura = ''; main().innerHTML = paginas[PG](); if (PG === 'pedido' && $('#msgs')) chat(); }
function mensagens(l) {
  const c = $('#msgs'); if (!c || assinatura === JSON.stringify(l)) return; assinatura = JSON.stringify(l);
  c.innerHTML = l.map(m => `<div class="bolha ${m.loja ? 'loja-msg' : 'minha'}"><b>${m.loja ? 'Vendedor' : 'Você'}</b><p>${esc(m.texto)}</p><small>${data(m.em)}</small></div>`).join('') || '<p>Envie a primeira mensagem.</p>';
  c.scrollTop = c.scrollHeight;
}
const chat = () => $('#chat') && api(`pedidos/${ID}/chat`).then(mensagens).catch(() => {});
async function carregar() {
  loja = await api('loja'); aplicarMarca(loja.config);
  pedidos = loja.usuario ? await api('meus-pedidos') : [];
  perfil = loja.usuario ? await api('perfil') : {};
  desenhar();
}
const mudar = (id, q) => { const p = prod(id), n = Math.min(q, p.estoque); if (n > 0) carrinho[id] = n; else delete carrinho[id]; gravar('carrinho', carrinho); };
const por = id => mudar(id, (carrinho[id] || 0) + Math.max(1, Math.floor(Number($('#qtd')?.value) || 1)));
const acoes = {
  adicionar: v => { por(v); topo(); avisar('Adicionado ao carrinho.'); },
  comprar: v => { por(v); location.href = '/checkout.html'; },
  mais: v => { mudar(v, carrinho[v] + 1); desenhar(); }, menos: v => { mudar(v, carrinho[v] - 1); desenhar(); }, remover: v => { mudar(v, 0); desenhar(); },
  limpar: () => { if (confirm('Esvaziar o carrinho?')) { carrinho = {}; gravar('carrinho', carrinho); desenhar(); } },
  favorito: v => { v = Number(v); favs = favs.includes(v) ? favs.filter(i => i !== v) : [...favs, v]; gravar('favoritos', favs); desenhar(); },
  compartilhar: async () => { await navigator.clipboard.writeText(location.href); avisar('Link copiado.'); },
  copiar: async v => { await navigator.clipboard.writeText(v); avisar('Copiado.'); },
  filtrar: v => { filtro = v; desenhar(); }, imprimir: () => print(),
  rapida: v => { $('#chat').elements.texto.value = v; $('#chat').elements.texto.focus(); },
  repetir: v => { pedidos.find(p => p.id === Number(v)).itens.forEach(i => { const p = loja.produtos.find(x => x.nome === i.nome); if (p) mudar(p.id, i.qtd); }); location.href = '/carrinho.html'; },
  verificar: async v => { const p = await api(`pedidos/${v}/verificar`, 'POST'); if (p.status === 'aguardando_pagamento') avisar('Pagamento ainda não confirmado.'); else await carregar(); },
  sair: async () => { await api('sair', 'POST'); await carregar(); },
};
document.addEventListener('click', async e => { const b = e.target.closest('[data-acao]'); if (!b) return; try { await acoes[b.dataset.acao](b.dataset.v); } catch (err) { avisar(err.message); } });
document.addEventListener('input', e => {
  if (e.target.id === 'cpf') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(?=\d)/g, '$1.').replace(/\.(\d{2})$/, '-$1');
  if (e.target.id === 'busca-faq') document.querySelectorAll('details').forEach(d => { d.hidden = !d.textContent.toLowerCase().includes(e.target.value.toLowerCase()); });
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, dados = Object.fromEntries(new FormData(f)), b = f.querySelector('button:not([type=button])'); b.disabled = true;
  try {
    if (f.id === 'pagar') {
      const p = await api('pedidos', 'POST', { ...dados, itens: itensCarrinho().map(([p, qtd]) => ({ id: p.id, qtd })) });
      gravar('carrinho', {}); location.href = `/pedido.html?id=${p.id}`; return;
    }
    if (f.id === 'chat') { mensagens(await api(`pedidos/${ID}/chat`, 'POST', dados)); f.reset(); }
    else if (f.dataset.form === 'perfil') { const img = await lerImagem(f.elements.foto); delete dados.foto; if (img) dados.novaImagem = img; await api('perfil', 'PUT', dados); await carregar(); avisar('Perfil salvo.'); }
    else if (f.dataset.form === 'avaliar') { await api('avaliar', 'POST', { ...dados, produto: ID }); await carregar(); avisar('Avaliação enviada.'); }
    else { await api(f.dataset.form, 'POST', dados); await carregar(); avisar('Feito!'); }
  } catch (err) { avisar(err.message); }
  b.disabled = false;
});
setInterval(async () => {
  if (PG !== 'pedido' || document.hidden) return;
  const p = pedidos.find(x => x.id === ID); if (!p) return;
  if (p.status === 'aguardando_pagamento') { const n = await api(`pedidos/${ID}/verificar`, 'POST').catch(() => null); if (n && n.status !== p.status) await carregar(); } else chat();
}, 8000);
document.body.insertAdjacentHTML('beforeend', '<button type="button" class="sobe sec" aria-label="Voltar ao topo">↑</button>');
document.querySelector('.sobe').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
carregar().catch(e => avisar(e.message));
