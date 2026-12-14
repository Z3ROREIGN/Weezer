// Documentação: https://docs.misticpay.com
const BASE = process.env.MISTICPAY_URL || 'https://api.misticpay.com/api';
async function chamar(rota, corpo) {
  const id = process.env.MISTICPAY_CLIENT_ID, segredo = process.env.MISTICPAY_CLIENT_SECRET;
  const falha = msg => Object.assign(new Error(msg), { status: 502 });
  if (!id || !segredo) throw falha('Pagamento não configurado.');
  const r = await fetch(BASE + rota, {
    method: 'POST', signal: AbortSignal.timeout(10000), body: JSON.stringify(corpo),
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(id + ':' + segredo).toString('base64') },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('MisticPay', r.status, j.code, j.requestId); throw falha('MisticPay: ' + (j.message || 'falha no pagamento.')); }
  return j;
}
module.exports = { criar: c => chamar('/transactions/create', c), consultar: transactionId => chamar('/transactions/check', { transactionId }) };
