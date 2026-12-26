/* Dados da loja.
   DEMO   (endereço sem ?loja=): tudo fica neste aparelho.
   ONLINE (endereço com ?loja=nome): tudo vem do banco de dados configurado em config.js. */
const PARAM = new URLSearchParams(location.search);
const SLUG = (PARAM.get('loja') || '').toLowerCase(), ONLINE = !!SLUG;
const PRIVADOS = ['pix', 'pixNome', 'vendedoras', 'respostas'];
const PAGAS = ['Pago', 'Separando', 'Enviado'], FAZER = ['Novo', 'Confirmado', 'Pago', 'Separando'];
const estDe = st => PAGAS.includes(st) ? 'baixa' : st === 'Cancelado' ? 'solto' : 'reserva';
let db = { loja: null, pecas: [], pedidos: [] };
// Endereço da loja, com parâmetros extras: vendedora, peça ou pedido para repetir
const link = (extra = {}, hash = 'loja') => { const u = new URL(location.href), q = new URLSearchParams(); if (SLUG) q.set('loja', SLUG); for (const k in extra) q.set(k, extra[k]); if (SLUG && CONFIG.linkCurto && hash === 'loja') { q.delete('loja'); return `${u.origin}/l/${SLUG}${q.size ? '?' + q : ''}`; } u.search = q; u.hash = hash; return u.href; };

/* ---------- Demonstração ---------- */
const K = 'varal-atacado-v4';
const demo = {
  carrega() { const d = ler(K, null); db = d?.v === 4 ? d : baseExemplo(); if (db.pedidos.every(o => o.ex) && db.pecas.every(p => /^r\d+$/.test(p.id)) && db.proximo === 1008 && !db.mudou) { const b = baseExemplo(); db.pedidos = b.pedidos; } },
  grava() { db.mudou = true; if (!gravar(K, db)) { this.carrega(); throw Error('A memória deste aparelho encheu. Use menos fotos na demonstração.'); } },
  mexe(itens, de, para) {
    if (de === para) return;
    const Q = { baixa: -1 }, R = { reserva: 1 }, dq = (Q[para] || 0) - (Q[de] || 0), dr = (R[para] || 0) - (R[de] || 0), l = [];
    for (const i of itens) for (const [c, cn, t, q] of i.g) { const e = db.pecas.find(p => p.id === i.peca)?.est?.[c + '|' + t]; if (!e) continue; if (de === 'solto' && e.q - e.r < q) throw Error(`Estoque insuficiente: ${i.nome}, ${cn} ${t}. Disponível: ${Math.max(0, e.q - e.r)}.`); l.push([e, q]); }
    l.forEach(([e, q]) => { e.q = Math.max(0, e.q + dq * q); e.r = Math.max(0, e.r + dr * q); });
  },
  expira() { const h = db.loja.reservaH; if (!h) return; let m = 0; db.pedidos.forEach(o => { if (!o.ex && o.st === 'Novo' && o.data < Date.now() - h * 36e5) { this.mexe(o.itens, 'reserva', 'solto'); o.st = 'Cancelado'; o.motivo = 'A reserva venceu'; m = 1; } }); if (m) this.grava(); },
  async catalogo() { this.carrega(); this.expira(); },
  async painel() { this.carrega(); this.expira(); },
  async pulso() { return { ultimo: Math.max(0, ...db.pedidos.map(o => o.n)) }; },
  logado: () => true, async entrar() {}, sair() {},
  async criarPedido(chave, cli, itens, livre) {
    const l = db.loja, vend = l.vendedoras.find(v => v.id === cli.vend), por = {};
    itens.forEach(([p, c, t, q]) => (por[p] ??= []).push([c, t, q]));
    const its = Object.entries(por).map(([id, g]) => { const p = db.pecas.find(x => x.id === id), gs = g.map(([c, t, q]) => [c, p.cores.find(x => x.id === c).nome, t, q]), q = gs.reduce((s, x) => s + x[3], 0); return { peca: id, nome: p.nome, ref: p.ref || '', preco: p.preco, q, v: cent(p.preco * q), g: gs }; });
    const q = its.reduce((s, x) => s + x.q, 0), sub = cent(its.reduce((s, x) => s + x.v, 0)), desc = livre ? 0 : cent(sub * faixa(l, q) / 100);
    this.mexe(its, 'solto', 'reserva');
    const o = { id: chave, ...cli, vend: vend?.nome || '', n: db.proximo++, st: 'Novo', itens: its, q, sub, desc, total: cent(sub - desc), envio: {}, sep: [], motivo: '', data: Date.now(), pagoEm: 0 };
    db.pedidos.unshift(o); this.grava(); return { ...o, zapLoja: vend?.zap || l.zap };
  },
  async salvarLoja(l) { db.loja = l; this.grava(); },
  async salvarPeca(p, est) { const a = db.pecas.find(x => x.id === p.id), e = {}; p.cores.forEach(c => p.tams.forEach(t => { const k = chaveEst(c, t); if (k in est) { if (est[k] !== null) e[k] = { q: est[k], r: a?.est?.[k]?.r || 0 }; } else if (a?.est?.[k]) e[k] = a.est[k]; })); p = { ...p, est: e, id: p.id || 'n' + Date.now().toString(36) }; db.pecas = a ? db.pecas.map(x => x === a ? p : x) : [p, ...db.pecas]; this.grava(); },
  async excluirPeca(id) { db.pecas = db.pecas.filter(p => p.id !== id); this.grava(); },
  async salvarPedido(id, { st, envio, sep }) { const o = db.pedidos.find(x => x.id === id); if (st && st !== o.st) { this.mexe(o.itens, estDe(o.st), estDe(st)); if (o.st === 'Cancelado' && st === 'Novo') o.data = Date.now(); o.st = st; o.motivo = ''; o.pagoEm = estDe(st) === 'baixa' ? o.pagoEm || Date.now() : 0; } if (envio) o.envio = envio; if (sep) o.sep = sep; this.grava(); },
  async excluirPedido(id) { db.pedidos = db.pedidos.filter(o => o.id !== id || o.st !== 'Cancelado'); this.grava(); },
  async foto(c) { return c.toDataURL('image/jpeg', .72); },
};

/* ---------- Banco de dados online (Supabase) ---------- */
const KS = 'sessao-' + SLUG;
let sessao = ONLINE ? ler(KS, null) : null, renovando = null;
const http = async (cam, { corpo, auth, tipo = 'application/json', bruto } = {}) => {
  if (!CONFIG.url || !CONFIG.chave) throw Error('Esta loja ainda não foi ligada ao banco de dados.');
  let r;
  try { r = await fetch(CONFIG.url.replace(/\/$/, '') + cam, { method: 'POST', headers: { apikey: CONFIG.chave, 'Content-Type': tipo, ...(auth ? { Authorization: 'Bearer ' + auth } : {}) }, body: bruto || JSON.stringify(corpo || {}) }); }
  catch { throw Error('Sem conexão. Confira a internet e tente de novo.'); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch {}
  if (r.ok) return j;
  // P0001 é o código das mensagens escritas por nós no banco. As outras são técnicas.
  throw Object.assign(Error(j?.code === 'P0001' ? j.message : 'Não deu para concluir. Tente de novo em instantes.'), { status: r.status, detalhe: t });
};
const guardaSessao = j => { sessao = j && { a: j.access_token, r: j.refresh_token, ate: Date.now() + (j.expires_in - 60) * 1000 }; if (sessao) gravar(KS, sessao); else localStorage.removeItem(KS); };
const ficha = async () => {
  if (!sessao) throw Object.assign(Error('Entre de novo no painel.'), { status: 401 });
  if (Date.now() > sessao.ate) await (renovando ??= http('/auth/v1/token?grant_type=refresh_token', { corpo: { refresh_token: sessao.r } }).then(guardaSessao, e => { if (e.status >= 400 && e.status < 500) { guardaSessao(null); throw Object.assign(Error('Sua entrada venceu. Entre de novo.'), { status: 401 }); } throw e; }).finally(() => renovando = null));
  return sessao.a;
};
const rpc = async (f, corpo, comLogin = true) => http('/rest/v1/rpc/' + f, { corpo, auth: comLogin ? await ficha() : null });
const online = {
  async catalogo() { const r = await rpc('catalogo', { p_slug: SLUG }, false); db.loja = { descontos: [], vendedoras: [], respostas: [], ...r.loja }; db.pecas = r.pecas; },
  async painel() { const r = await rpc('painel'); db = { ...r, loja: { descontos: [], vendedoras: [], respostas: [], ...r.loja } }; },
  pulso: () => rpc('pulso'),
  logado: () => !!sessao,
  async entrar(email, password) { try { guardaSessao(await http('/auth/v1/token?grant_type=password', { corpo: { email, password } })); } catch (e) { throw e.status === 400 ? Error('E-mail ou senha não conferem.') : e; } },
  sair() { guardaSessao(null); },
  criarPedido: (chave, cli, itens) => rpc('criar_pedido', { p_slug: SLUG, p_chave: chave, p_cliente: cli, p_itens: itens }, false),
  async salvarLoja(l) { const pub = {}, pri = {}; for (const k in l) if (k !== 'id' && k !== 'slug') (PRIVADOS.includes(k) ? pri : pub)[k] = l[k]; await rpc('salvar_loja', { p_publico: pub, p_privado: pri }); await this.painel(); },
  async salvarPeca({ id, est: _, ativo, ...dados }, est) { await rpc('salvar_peca', { p_id: id || null, p_dados: dados, p_ativo: ativo, p_est: est }); await this.painel(); },
  async excluirPeca(id) { await rpc('excluir_peca', { p_id: id }); await this.painel(); },
  async salvarPedido(id, { st, envio, sep }) { await rpc('salvar_pedido', { p_id: id, p_st: st || null, p_envio: envio || null, p_sep: sep || null }); if (st || envio) await this.painel(); },
  async excluirPedido(id) { await rpc('excluir_pedido', { p_id: id }); await this.painel(); },
  async foto(c) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)), n = `${db.loja.id}/${novoId()}.jpg`; await http('/storage/v1/object/fotos/' + n, { bruto: b, tipo: 'image/jpeg', auth: await ficha() }); return CONFIG.url.replace(/\/$/, '') + '/storage/v1/object/public/fotos/' + n; },
};
const API = ONLINE ? online : demo;

const faixa = (l, q) => Math.max(0, ...(l.descontos || []).filter(d => q >= d.min).map(d => d.pct));
const peca = id => db.pecas.find(p => p.id === id), ped = id => db.pedidos.find(o => o.id === id);
// Diminui a foto antes de guardar
const preparaFoto = (f, lado = 1200) => new Promise((ok, ruim) => {
  const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const k = Math.min(1, (ONLINE ? lado : Math.min(lado, 800)) / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); API.foto(c).then(ok, ruim); };
  im.onerror = () => ruim(Error('Não deu para abrir essa foto. Use JPG ou PNG.')); im.src = u;
});
