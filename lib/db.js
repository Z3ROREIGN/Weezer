// Banco: Upstash Redis (Vercel) ou arquivo local em data/ para testes
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const catalogo = require('./catalogo');
const URL_R = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const DIR = path.join(__dirname, '..', 'data');
const db = {};
let sujo = false, imagens = [];

async function redis(...cmd) {
  const r = await fetch(URL_R, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(8000) });
  const j = await r.json();
  if (j.error) throw new Error('Redis: ' + j.error);
  return j.result;
}
async function ler(chave) {
  if (URL_R) return redis('GET', chave);
  if (process.env.VERCEL) throw new Error('Conecte um banco Upstash Redis ao projeto.');
  try { return fs.readFileSync(path.join(DIR, chave.replace(/:/g, '_')), 'utf8'); } catch { return null; }
}
async function gravar(chave, valor) {
  if (URL_R) return redis('SET', chave, valor);
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, chave.replace(/:/g, '_')), valor);
}
function inicial() {
  let id = 0;
  const produtos = catalogo().map(p => ({ id: ++id, ...p, preco: 0, estoque: 0, imagem: '', ativo: true, destaque: false }));
  return {
    seq: { usuario: 0, produto: id, pedido: 0 }, usuarios: [], sessoes: {}, pedidos: [], produtos,
    config: {
      nome: 'Weezer', slogan: 'Heróis, pets e itens de Anime Pixel Legends', aviso: 'Bem-vindo à Weezer! Pagamento por Pix.',
      cor: '#8b5cf6', logo: '', pixChave: '', pixNome: '', whatsapp: '', discord: '', instrucoes: 'Nunca pedimos a sua senha do Roblox.',
    },
  };
}
// Uma requisição por vez: fila nesta instância + trava no Redis entre instâncias.
// Sem isso a mesma conta poderia ser vendida duas vezes.
let fila = Promise.resolve();
function transacao(escreve, fn) {
  const rodar = async () => {
    const dono = crypto.randomUUID();
    if (escreve && URL_R) {
      for (let i = 0; !(await redis('SET', 'weezer:trava', dono, 'NX', 'PX', 30000)); i++) {
        if (i > 60) throw Object.assign(new Error('Loja ocupada, tente de novo.'), { status: 503 });
        await new Promise(ok => setTimeout(ok, 200));
      }
    }
    try {
      const salvo = await ler('weezer:db');
      for (const k of Object.keys(db)) delete db[k];
      Object.assign(db, salvo ? JSON.parse(salvo) : inicial());
      sujo = !salvo && escreve; imagens = [];
      const resultado = await fn();
      if (escreve && sujo) {
        for (const [n, d] of imagens) await gravar('weezer:img:' + n, d);
        await gravar('weezer:db', JSON.stringify(db));
      }
      return resultado;
    } finally {
      if (escreve && URL_R) await redis('EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0", 1, 'weezer:trava', dono);
    }
  };
  const p = fila.then(rodar);
  fila = p.catch(() => {});
  return p;
}
module.exports = { db, ler, transacao, salvar: () => { sujo = true; }, guardarImagem: (n, d) => imagens.push([n, d]) };
