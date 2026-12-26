/* Loja: o que a cliente vê */
const KB = 'sacola-v4-' + SLUG, KC = 'cliente-v4-' + SLUG, KU = 'ultimo-v4-' + SLUG, KV = 'vend-v4-' + SLUG;
let bag = ler(KB, {}), cli = { cli: '', zap: '', cid: '', env: 'Excursão', exc: '', pag: 'Pix', obs: '', ...ler(KC, {}) }, chavePed = null;
if (PARAM.get('v')) gravar(KV, PARAM.get('v').slice(0, 40));
const FILTRO0 = { gen: '', cat: 'Todas', tam: '', max: '', ord: 'novas', tag: '' };
let filtro = { ...FILTRO0 }, busca = '';
const kb = (p, c, t) => [p.id, c.id, t].join('|');

function conta() {
  const l = [];
  for (const p of db.pecas) {
    if (!p.ativo) continue; const cs = []; let q = 0;
    for (const c of p.cores) { const ts = p.tams.map(t => [t, Math.min(bag[kb(p, c, t)] || 0, disp(p, c, t))]).filter(x => x[1]); if (ts.length) { cs.push([c, ts]); q += ts.reduce((s, x) => s + x[1], 0); } }
    if (q) l.push({ p, cs, q, v: cent(p.preco * q) });
  }
  const L = db.loja, minP = L.minP || 0, minV = L.minV || 0, q = l.reduce((s, x) => s + x.q, 0), sub = cent(l.reduce((s, x) => s + x.v, 0)), pct = faixa(L, q), desc = cent(sub * pct / 100);
  const fp = Math.max(0, minP - q), fv = Math.max(0, cent(minV - sub)), prox = (L.descontos || []).filter(d => d.min > q).sort((a, b) => a.min - b.min)[0];
  return { l, q, sub, pct, desc, total: cent(sub - desc), prox, ok: q > 0 && !fp && !fv, falta: [fp && pcs(fp), fv && brl(fv)].filter(Boolean).join(' e '), barra: Math.min(100, minP ? q / minP * 100 : 100, minV ? sub / minV * 100 : 100), lucro: cent(l.reduce((s, x) => s + (x.p.revenda > x.p.preco ? (x.p.revenda - x.p.preco) * x.q : 0), 0) + desc) };
}
const itensPedido = s => s.l.flatMap(x => x.cs.flatMap(([c, ts]) => ts.map(([t, q]) => [x.p.id, c.id, t, q])));
const regra = () => { const { minP, minV } = db.loja, r = [minP && pcs(minP), minV && brl(minV)].filter(Boolean).join(' e '); return r ? `Pedido mínimo de ${r}, misturando modelos, cores e tamanhos.` : 'Sem pedido mínimo. Misture modelos, cores e tamanhos.'; };

function marca() {
  const l = db.loja; pintaMarca(l.cor);
  $$('[data-nome]').forEach(e => e.innerHTML = urlFoto(l.logo) ? `<img class="logo" src="${esc(l.logo)}" alt="${esc(l.nome)}">` : esc(l.nome));
  $('#frase').textContent = l.frase; $('#regra').textContent = regra(); $('#howMin').textContent = regra(); $('#cidade').textContent = l.cidade; $('#rNome').textContent = l.nome;
  $('#falar').href = waLink(l.zap, `Oi! Estou vendo o catálogo da ${l.nome}.`);
  const b = urlFoto(l.banner); $('#capa').classList.toggle('comfoto', !!b); $('#banner').innerHTML = b ? `<img src="${esc(b)}" alt="">` : ''; $('#varal').hidden = !!b || ONLINE;
}
function varal(al) {
  const e = $(al), W = e.clientWidth, n = W < 420 ? 3 : W < 700 ? 4 : 6, vs = VARAL.filter(v => peca(v[0])?.ativo).slice(0, n), w0 = Math.min(210, W / n * .82), H = Math.max(10, W * .02);
  e.innerHTML = `<svg aria-hidden="true"><path d="M0 8Q${W / 2} ${8 + 2 * H} ${W} 8" fill="none" stroke="currentColor" stroke-width="2.500"/></svg>` + vs.map(([id, f, pin], i) => {
    const w = w0 * (f === 'v-jeans' ? .62 : 1), x = W / n * (i + .5), t = x / W;
    return `<button data-p="${id}" aria-label="Ver ${esc(peca(id).nome)}" style="left:${(x - w / 2).toFixed()}px;top:${(8 + 4 * H * t * (1 - t) - pin * w).toFixed()}px;width:${w.toFixed()}px;animation-delay:${-i * 1.3}s"><img src="img/${f}.webp" alt=""></button>`;
  }).join('');
}

const doGen = p => !filtro.gen || !p.gen || p.gen === 'Unissex' || p.gen === filtro.gen;
const passa = p => p.ativo && doGen(p) && (filtro.cat === 'Todas' || p.cat === filtro.cat) && (!filtro.tag || p.tag === filtro.tag) && (!filtro.max || p.preco <= filtro.max)
  && (!filtro.tam || p.tams.includes(filtro.tam) && p.cores.some(c => disp(p, c, filtro.tam) > 0))
  && (!busca || nz([p.nome, p.ref, p.cat, p.gen, ...p.cores.map(c => c.nome)].join(' ')).includes(nz(busca)));
function cartaoPeca(p, na) {
  const e = temEstoque(p), s = situacao(p), pouco = e && !s.livre && s.total <= 6;
  return `<button class="p ${e ? '' : 'off'}" data-p="${esc(p.id)}"><span class="pic">${fig(p)}${!e ? '<span class="tag cinza">Esgotado</span>' : p.tag ? `<span class="tag ${p.tag === 'Promoção' ? 'promo' : ''}">${esc(p.tag)}</span>` : ''}${na ? `<span class="nosac">${pcs(na)} no pedido</span>` : pouco ? '<span class="nosac pouco">Últimas peças</span>' : ''}</span><span class="pn">${esc(p.nome)}</span><span class="pr">${brl(p.preco)}${p.de > p.preco ? ` <s>${brl(p.de)}</s>` : ''}</span><span class="sw">${p.cores.slice(0, 5).map(c => `<i style="background:${hex(c.hex)}"></i>`).join('')}<small>${p.cores.length > 1 ? p.cores.length + ' cores, ' : ''}${esc(p.tams[0])}${p.tams.length > 1 ? ' ao ' + esc(p.tams.at(-1)) : ''}</small></span></button>`;
}
function vitrine() {
  const s = conta(), na = Object.fromEntries(s.l.map(x => [x.p.id, x.q])), cs = ['Todas', ...new Set(db.pecas.filter(p => p.ativo && doGen(p)).map(p => p.cat))];
  if (!cs.includes(filtro.cat)) filtro.cat = 'Todas';
  $('#cats').innerHTML = cs.map(c => `<button aria-pressed="${c === filtro.cat}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  const nf = [filtro.gen, filtro.tam, filtro.max, filtro.ord !== 'novas'].filter(Boolean).length; $('#abreFiltro').innerHTML = ic('filtro') + '<span>Filtrar</span>' + (nf ? `<b>${nf}</b>` : '');
  const l = db.pecas.filter(passa), ativo = busca || nf || filtro.cat !== 'Todas' || filtro.tag;
  if (filtro.ord === 'menor') l.sort((a, b) => a.preco - b.preco); if (filtro.ord === 'maior') l.sort((a, b) => b.preco - a.preco);
  $('#capa').hidden = !!ativo;
  $('#secoes').innerHTML = ativo ? '' : [['Novidade', 'Novidades'], ['Mais vendida', 'Mais vendidas'], ['Promoção', 'Promoções']].map(([t, n]) => { const x = db.pecas.filter(p => p.ativo && p.tag === t && temEstoque(p)); return x.length > 1 ? `<section class="faixa"><div class="hd"><h2>${n}</h2><button class="lk" data-tag="${t}">Ver todas</button></div><div class="rol">${x.map(p => cartaoPeca(p, na[p.id])).join('')}</div></section>` : ''; }).join('');
  $('#tit').innerHTML = `<h2>${filtro.tag ? { Novidade: 'Novidades', 'Mais vendida': 'Mais vendidas', 'Promoção': 'Promoções' }[filtro.tag] : ativo ? esc(filtro.cat === 'Todas' ? 'Resultado' : filtro.cat) : 'Todas as peças'} <small>${l.length}</small></h2>${ativo ? '<button class="lk" data-limpa>Limpar filtros</button>' : ''}`;
  $('#grid').innerHTML = l.map(p => cartaoPeca(p, na[p.id])).join('') || `<p class="vazio">${db.pecas.length ? 'Nenhuma peça com esses filtros. Tente outro tamanho ou categoria.' : 'As peças desta loja aparecem aqui em breve.'}</p>`;
}
function barra() {
  const s = conta(); $('#bagN').textContent = s.q; $('#bar').hidden = !s.q;
  $('#barT').innerHTML = `<b>${pcs(s.q)}, ${brl(s.total)}</b><br>${!s.ok ? `Faltam ${s.falta} para o mínimo` : s.prox ? `Mais ${pcs(s.prox.min - s.q)} e ganha ${s.prox.pct}% de desconto` : s.pct ? `Desconto de ${s.pct}% aplicado` : 'Mínimo atingido'}`; $('#barP').style.width = s.barra + '%';
}
const mudaBag = () => { for (const k in bag) if (!bag[k]) delete bag[k]; chavePed = null; gravar(KB, bag); barra(); };

function abreFiltro() {
  const tams = [...new Set(db.pecas.filter(p => p.ativo).flatMap(p => p.tams))], gs = [['', 'Tudo'], ['Feminino', 'Feminino'], ['Masculino', 'Masculino']], chip = (k, v, n) => `<button data-fk="${k}" data-fv="${esc(v)}" aria-pressed="${String(filtro[k]) === String(v)}">${esc(n)}</button>`;
  abrir('#dF', `<div class="sh">${topo('Filtrar peças')}<h3 class="fh">Para quem</h3><div class="ops">${gs.map(([v, n]) => chip('gen', v, n)).join('')}</div><h3 class="fh">Tamanho disponível</h3><div class="ops">${chip('tam', '', 'Todos')}${tams.map(t => chip('tam', t, t)).join('')}</div><h3 class="fh">Preço por peça</h3><div class="ops">${chip('max', '', 'Todos')}${[30, 50, 70, 100].map(v => chip('max', v, 'Até R$ ' + v)).join('')}</div><h3 class="fh">Ordem</h3><div class="ops">${[['novas', 'Ordem da loja'], ['menor', 'Menor preço'], ['maior', 'Maior preço']].map(([v, n]) => chip('ord', v, n)).join('')}</div><div class="ft"><button class="lk" data-limpa>Limpar</button><button class="b" data-x>Ver ${pcs(db.pecas.filter(passa).length)}</button></div></div>`, 'n');
}
$('#dF').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.fk) { filtro[b.dataset.fk] = b.dataset.fk === 'max' ? +b.dataset.fv || '' : b.dataset.fv; vitrine(); scrollTo(0, 0); const y = $('#dF').scrollTop; abreFiltro(); $('#dF').scrollTop = y; } else if ('limpa' in b.dataset) { filtro = { ...FILTRO0 }; vitrine(); $('#dF').close(); } });

/* ---------- Peça aberta ---------- */
let atual, corSel, fotosP;
function abrePeca(id) {
  const p = peca(id); if (!p) return; atual = id; corSel = 0;
  fotosP = p.cores.flatMap((c, i) => (c.fotos || []).filter(urlFoto).map(f => ({ f, i, n: c.nome })));
  const med = p.tams.filter(t => p.medidas?.[t]), grade = p.grade && p.tams.filter(t => p.grade[t]).map(t => tamTx(p.grade[t], t)).join(', ');
  abrir('#dP', `<div class="pd"><div class="side"><div class="gal" id="gal" tabindex="0" aria-label="Fotos da peça">${fotosP.map((x, k) => `<button data-zoom="${k}" aria-label="Ampliar foto, ${esc(x.n)}"><img src="${esc(x.f)}" alt="${esc(p.nome + ' ' + x.n)}"></button>`).join('') || `<div class="nada">${fig(p)}</div>`}</div>${fotosP.length > 1 ? `<span class="cont" id="cont">1 de ${fotosP.length}</span>` : ''}<div class="gb"><button class="x" data-share aria-label="Compartilhar peça">${ic('enviar')}</button><button class="x" data-x aria-label="Fechar">${ic('x')}</button></div></div>
  <div class="in"><h2>${esc(p.nome)}</h2><div class="pr">${brl(p.preco)}${p.de > p.preco ? ` <s>${brl(p.de)}</s>` : ''} <small>por peça</small></div>${p.revenda > p.preco ? `<p class="rev">Revenda sugerida: <b>${brl(p.revenda)}</b></p>` : ''}<p class="sm">${p.ref ? `Ref. ${esc(p.ref)}. ` : ''}${esc(p.info)}</p>
  <div class="extras">${/^https:\/\//.test(p.video || '') ? `<a class="lk" href="${esc(p.video)}" target="_blank" rel="noopener noreferrer">${ic('video')} Ver vídeo</a>` : ''}</div>
  ${med.length ? `<details class="med"><summary>Tabela de medidas</summary><dl>${med.map(t => `<div><dt>${esc(t)}</dt><dd>${esc(p.medidas[t])}</dd></div>`).join('')}</dl><p class="sm">Medidas em centímetros.</p></details>` : ''}
  <p class="inst">${grade ? `Vendida em grade fechada: ${esc(grade)}.` : 'Toque no tamanho para somar peças'}</p><div id="pg"></div><div class="ft"><div id="pt"></div><button class="b" data-x>Continuar</button></div></div></div>`);
  gradePeca();
  const g = $('#gal'); g.onscroll = () => { const k = Math.round(g.scrollLeft / g.clientWidth); if ($('#cont')) $('#cont').textContent = `${k + 1} de ${fotosP.length}`; };
}
const kitMax = (p, c) => Math.min(...p.tams.filter(t => p.grade[t]).map(t => Math.floor(disp(p, c, t) / p.grade[t])));
const kitTem = (p, c) => { const t = p.tams.find(t => p.grade[t]); return Math.min(kitMax(p, c), Math.floor((bag[kb(p, c, t)] || 0) / p.grade[t])); };
function gradePeca() {
  const p = peca(atual);
  $('#pg').innerHTML = p.cores.map((c, i) => {
    const nome = `<button class="cn" data-cs="${i}" aria-pressed="${i === corSel}"><i style="background:${hex(c.hex)}"></i>${esc(c.nome)}</button>`;
    if (p.grade) { const m = kitMax(p, c), k = kitTem(p, c), n = p.tams.reduce((s, t) => s + (p.grade[t] || 0), 0); return `<div class="cor"><div class="hd">${nome}${m ? `<div class="kit"><button data-kit="-1" data-i="${i}" ${k ? '' : 'disabled'} aria-label="Tirar uma grade ${esc(c.nome)}">−</button><b>${k}</b><button data-kit="1" data-i="${i}" ${k >= m ? 'disabled' : ''} aria-label="Somar uma grade ${esc(c.nome)}">+</button></div>` : '<span class="sm">Esgotada</span>'}</div>${m ? `<p class="sm">${k === 1 ? '1 grade' : k + ' grades'}, ${pcs(k * n)}</p>` : ''}</div>`; }
    return `<div class="cor"><div class="hd">${nome}<button class="lk" data-um="${i}">+1 de cada</button></div><div class="tms n${p.tams.length > 4 ? 5 : 4}">${p.tams.map((t, j) => { const d = disp(p, c, t), q = Math.min(d, bag[kb(p, c, t)] || 0); return `<div class="tm ${q ? 'on' : ''}"><button class="mais" data-q="1" data-i="${i}" data-j="${j}" ${d <= 0 ? 'disabled' : ''} aria-label="${d <= 0 ? 'Esgotado' : 'Somar'} ${esc(c.nome)} ${esc(t)}, ${q} no pedido"><span>${esc(t)}</span><b>${d <= 0 ? '–' : q}</b>${d > 0 && d <= BAIXO ? `<em>${d === 1 ? 'última' : 'só ' + d}</em>` : ''}</button><button class="menos" data-q="-1" data-i="${i}" data-j="${j}" ${q ? '' : 'disabled'} aria-label="Tirar ${esc(c.nome)} ${esc(t)}">−</button></div>`; }).join('')}</div></div>`;
  }).join('');
  const l = conta().l.find(x => x.p.id === p.id); $('#pt').innerHTML = l ? `<b>${pcs(l.q)}</b><br>${brl(l.v)}` : 'Nenhuma peça ainda';
}
$('#dP').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const p = peca(atual), d = b.dataset;
  if ('x' in d) return;
  if ('share' in d) return compartilhar(`${p.nome}, ${brl(p.preco)}`, link({ p: p.id }));
  if (d.zoom) return zoom(+d.zoom);
  const poe = (i, t, n) => { const c = p.cores[i], m = disp(p, c, t), a = Math.min(m, bag[kb(p, c, t)] || 0); if (n > 0 && a + n > m) { aviso(m ? `Só tem ${pcs(m)} de ${c.nome} ${t}.` : 'Tamanho esgotado.'); n = m - a; } bag[kb(p, c, t)] = Math.min(999, Math.max(0, a + n)); };
  let sel;
  if (d.cs) { corSel = +d.cs; sel = `[data-cs="${corSel}"]`; }
  else if (d.um) { corSel = +d.um; p.tams.forEach(t => { if (disp(p, p.cores[corSel], t) > (bag[kb(p, p.cores[corSel], t)] || 0)) poe(corSel, t, 1); }); sel = `[data-um="${corSel}"]`; }
  else if (d.kit) { corSel = +d.i; const c = p.cores[corSel], k = Math.max(0, Math.min(kitMax(p, c), kitTem(p, c) + +d.kit)); p.tams.forEach(t => bag[kb(p, c, t)] = k * (p.grade[t] || 0)); sel = `[data-kit="${d.kit}"][data-i="${corSel}"]`; }
  else if (d.q) { corSel = +d.i; poe(corSel, p.tams[+d.j], +d.q); sel = `[data-q="${d.q}"][data-i="${corSel}"][data-j="${d.j}"]`; }
  else return;
  mudaBag(); gradePeca(); $('#pg ' + sel)?.focus({ preventScroll: true });
  const k = fotosP.findIndex(x => x.i === corSel), g = $('#gal'); if (k >= 0 && fotosP[Math.round(g.scrollLeft / g.clientWidth)]?.i !== corSel) g.scrollTo({ left: k * g.clientWidth });
});
function zoom(k) { abrir('#dZ', `<button class="x" data-x aria-label="Fechar foto">${ic('x')}</button><div class="zw" id="zw"><img src="${esc(fotosP[k].f)}" alt=""></div>`, 'z'); $('#zw').onclick = e => { const w = $('#zw'), r = w.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (w.classList.toggle('g')) w.scrollTo((w.scrollWidth - w.clientWidth) * x, (w.scrollHeight - w.clientHeight) * y); }; }

/* ---------- Pedido ---------- */
function abreBag() {
  const s = conta(), ult = ler(KU, null);
  if (!s.q) return abrir('#dB', `<div class="sh">${topo('Seu pedido')}<p class="vazio">Seu pedido está vazio. Escolha uma peça e monte a grade.</p><div class="fs"><button class="b full" data-x>Ver peças</button>${ult ? `<button class="b o full" data-rep>Repetir meu último pedido (${pcs(ult.q)})</button>` : ''}</div></div>`, 'n');
  abrir('#dB', `<div class="sh">${topo('Seu pedido')}${s.l.map(x => `<div class="it"><span class="pic">${fig(x.p, x.cs[0][0])}</span><div><h3>${esc(x.p.nome)}</h3>${x.cs.map(([c, ts]) => `<p>${esc(c.nome)}: ${esc(ts.map(([t, q]) => tamTx(q, t)).join(', '))}</p>`).join('')}<button class="lk" data-ed="${esc(x.p.id)}">Mudar</button><button class="lk" data-rm="${esc(x.p.id)}">Tirar</button></div><div class="dir"><b>${brl(x.v)}</b><br><span class="sm">${pcs(x.q)}</span></div></div>`).join('')}
  <div class="tot">${s.desc ? `<div><span>Subtotal</span><span>${brl(s.sub)}</span></div><div class="desc"><span>Desconto de ${s.pct}%</span><b>-${brl(s.desc)}</b></div>` : ''}<div class="g"><span>${pcs(s.q)}</span><span>${brl(s.total)}</span></div>${s.lucro > 0 ? `<div class="sm"><span>Sobra na revenda pelo preço sugerido, antes dos seus custos</span><b>${brl(s.lucro)}</b></div>` : ''}</div>
  ${s.ok ? s.prox ? `<p class="av">Com mais ${pcs(s.prox.min - s.q)} você ganha ${s.prox.pct}% de desconto.</p>` : '' : `<p class="av">Faltam ${s.falta} para fechar o pedido mínimo.</p>`}
  <form class="fs" id="fB"><label class="f">Seu nome<input id="cNome" required maxlength="60" autocomplete="name" value="${esc(cli.cli)}"></label><label class="f">Seu WhatsApp com DDD<input id="cZap" required inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder="(62) 99999-9999" value="${esc(cli.zap)}"></label><label class="f">Cidade e estado<input id="cCid" required maxlength="60" placeholder="Palmas, TO" value="${esc(cli.cid)}"></label>
  <div class="duo"><label class="f">Envio<select id="cEnv">${op(['Excursão', 'Transportadora', 'Correios', 'Retirar na loja'], cli.env)}</select></label><label class="f">Pagamento<select id="cPag">${op(['Pix', 'Cartão', 'Dinheiro'], cli.pag)}</select></label></div>
  <label class="f" id="lExc" ${cli.env === 'Excursão' ? '' : 'hidden'}>Nome da excursão e ponto de entrega<input id="cExc" maxlength="80" placeholder="Palmas Tur, box 12" value="${esc(cli.exc)}"></label><label class="f">Observação, se tiver<input id="cObs" maxlength="140" value="${esc(cli.obs)}"></label>
  <button class="b full" ${s.ok ? '' : 'disabled'}>Fechar pedido</button><p class="sm">Nada é cobrado aqui. ${db.loja.reservaH ? `As peças ficam reservadas por ${db.loja.reservaH} horas, e a` : 'A'} loja confirma frete e pagamento com você pelo WhatsApp.</p></form></div>`, 'n');
}
const guardaCli = () => { if (!$('#cNome')) return; cli = { cli: $('#cNome').value, zap: $('#cZap').value, cid: $('#cCid').value, env: $('#cEnv').value, exc: $('#cExc').value, pag: $('#cPag').value, obs: $('#cObs').value }; $('#lExc').hidden = cli.env !== 'Excursão'; gravar(KC, cli); };
$('#dB').addEventListener('input', guardaCli);
$('#dB').addEventListener('submit', e => {
  e.preventDefault(); guardaCli();
  ocupa(e.submitter, async () => {
    const s = conta(), zap = zapOk(cli.zap), exc = cli.exc.trim().replace(/^excurs[ãa]o\s+/i, '');
    if (!s.ok) return; if (!cli.cli.trim() || !cli.cid.trim()) throw Error('Preencha seu nome e sua cidade.'); if (!zap) throw Error('Confira seu WhatsApp: DDD mais o número.'); if (cli.env === 'Excursão' && !exc) throw Error('Escreva o nome da excursão e o ponto.');
    let o; chavePed ??= novoId();
    try { o = await API.criarPedido(chavePed, { cli: cli.cli.trim(), cid: cli.cid.trim(), zap, env: cli.env === 'Excursão' ? 'Excursão ' + exc : cli.env, pag: cli.pag, obs: cli.obs.trim(), vend: PARAM.get('v') || ler(KV, '') }, itensPedido(s)); }
    catch (x) { if (/estoque|catálogo|mudou/i.test(x.message)) { await API.catalogo().catch(() => {}); vitrine(); barra(); abreBag(); } throw x; }
    gravar(KU, { q: o.q, itens: o.itens.flatMap(i => i.g.map(([c, , t, q]) => [i.peca, c, t, q])) }); bag = {}; mudaBag(); chavePed = null;
    const t = textoPedido(o, db.loja);
    abrir('#dB', `<div class="sh">${topo(`Pedido ${o.n} registrado`)}<p>${db.loja.reservaH ? 'Suas peças estão reservadas. ' : ''}Agora mande a mensagem para a loja combinar frete e pagamento.</p><a class="b full verde" target="_blank" rel="noopener noreferrer" href="${esc(waLink(o.zapLoja, t))}">${ic('zap')} Enviar no WhatsApp</a><div class="zap">${negrito(t)}</div><button class="b o full" data-x>Voltar para a loja</button></div>`, 'n');
    await API.catalogo().catch(() => {}); vitrine(); barra();
  });
});
// Coloca uma lista de itens na sacola, respeitando o que ainda existe em estoque
function repete(itens) {
  bag = {}; let ped = 0, pos = 0;
  for (const [pi, ci, t, q] of itens) { ped += q; const p = peca(pi), c = p?.ativo && p.cores.find(c => c.id === ci); if (!c || !p.tams.includes(t)) continue; const n = Math.min(q, disp(p, c, t)); if (n > 0) bag[kb(p, c, t)] = n; }
  for (const p of db.pecas) if (p.grade) for (const c of p.cores) { const k = Math.max(0, kitTem(p, c)), ks = Math.min(...p.tams.filter(t => p.grade[t]).map(t => Math.floor((bag[kb(p, c, t)] || 0) / p.grade[t]))); p.tams.forEach(t => { if (bag[kb(p, c, t)]) bag[kb(p, c, t)] = Math.min(k, ks) * (p.grade[t] || 0); }); }
  mudaBag(); pos = conta().q; vitrine(); abreBag(); aviso(pos === ped ? 'Pedido anterior na sacola. Confira e feche.' : pos ? `${pcs(ped - pos)} não ${ped - pos === 1 ? 'está' : 'estão'} mais disponíveis.` : 'Essas peças não estão mais disponíveis.');
}
$('#dB').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if ('rep' in d) repete(ler(KU, { itens: [] }).itens); else if (d.ed) { $('#dB').close(); abrePeca(d.ed); } else if (d.rm) { for (const k in bag) if (k.startsWith(d.rm + '|')) delete bag[k]; mudaBag(); vitrine(); abreBag(); } });
$('#openBag').onclick = $('#barB').onclick = abreBag; $('#abreFiltro').onclick = abreFiltro;
$('#dP').addEventListener('close', () => vitrine());
$('#loja').addEventListener('click', e => {
  const b = e.target.closest('[data-p],[data-c],[data-tag],[data-limpa]'); if (!b) return; const d = b.dataset;
  if (d.p) return abrePeca(d.p);
  if (d.c) { filtro.cat = d.c; filtro.tag = ''; } else if (d.tag) filtro.tag = d.tag; else { filtro = { ...FILTRO0 }; busca = $('#busca').value = ''; }
  vitrine(); scrollTo(0, 0);
});
$('#busca').oninput = e => { busca = e.target.value; vitrine(); };
let abriuLink = false;
async function mostraLoja() {
  await API.catalogo(); marca(); document.title = db.loja.nome + ' | Catálogo de atacado';
  if (!ONLINE && !db.loja.banner) varal('#varal'); vitrine(); barra();
  if (abriuLink) return; abriuLink = true;
  if (PARAM.get('p')) abrePeca(PARAM.get('p'));
  if (PARAM.get('rep')) { let l = []; try { l = JSON.parse(PARAM.get('rep')); } catch {} PARAM.delete('rep'); if (Array.isArray(l)) repete(l.filter(x => Array.isArray(x) && x[3] > 0)); history.replaceState(null, '', link()); }
}
