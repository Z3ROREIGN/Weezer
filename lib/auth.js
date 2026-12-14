const crypto = require('crypto');
const { db, salvar } = require('./db');

const DURACAO = 7 * 24 * 3600 * 1000;
const hash = (senha, salt) => crypto.scryptSync(senha, salt, 64).toString('hex');
const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');

function definirSenha(u, senha) {
  u.salt = crypto.randomBytes(16).toString('hex');
  u.hash = hash(senha, u.salt);
}
function conferirSenha(u, senha) {
  return crypto.timingSafeEqual(Buffer.from(u.hash, 'hex'), Buffer.from(hash(senha, u.salt), 'hex'));
}
function novoUsuario(usuario, senha, roblox, admin) {
  const u = { id: ++db.seq.usuario, usuario, roblox, admin, bloqueado: false, criadoEm: new Date().toISOString() };
  definirSenha(u, senha);
  db.usuarios.push(u);
  return u;
}
function encerrarSessoes(idUsuario) {
  for (const [k, s] of Object.entries(db.sessoes)) if (s.id === idUsuario) delete db.sessoes[k];
}
function criarSessao(u) {
  for (const [k, s] of Object.entries(db.sessoes)) if (s.expira < Date.now()) delete db.sessoes[k];
  const token = crypto.randomBytes(32).toString('hex');
  db.sessoes[hashToken(token)] = { id: u.id, expira: Date.now() + DURACAO };
  salvar();
  return token;
}
function lerToken(req) {
  const m = /(?:^|;\\s*)sessao=([a-f0-9]{64})/.exec(req.headers.cookie || '');
  return m && m[1];
}
function usuarioDe(req) {
  const t = lerToken(req);
  const s = t && db.sessoes[hashToken(t)];
  if (!s || s.expira < Date.now()) return null;
  return db.usuarios.find(u => u.id === s.id && !u.bloqueado) || null;
}
function sair(req) {
  const t = lerToken(req);
  if (t) { delete db.sessoes[hashToken(t)]; salvar(); }
}
// O admin é criado a partir da variável ADMIN_SENHA
function garantirAdmin() {
  const senha = process.env.ADMIN_SENHA || '';
  if (senha.length < 8 || db.usuarios.some(u => u.admin)) return;
  novoUsuario('admin', senha, '', true);
  salvar();
}
module.exports = { definirSenha, conferirSenha, novoUsuario, criarSessao, encerrarSessoes, usuarioDe, sair, garantirAdmin, DURACAO };
