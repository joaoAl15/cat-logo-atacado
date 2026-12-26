/* Painel da lojista */
const ET = {
  Novo: { faz: 'Confirmar com a cliente', nome: 'Aguardando confirmação', vai: 'Confirmado', bt: 'Confirmar pedido', msg: 'Oi, {cliente}! Recebi seu pedido {pedido}, com {pecas}. As peças já estão reservadas. Vou ver o frete e já te confirmo.' },
  Confirmado: { faz: 'Receber pagamento', nome: 'Esperando pagamento', vai: 'Pago', bt: 'Marcar como pago', msg: 'Oi, {cliente}! Seu pedido {pedido} está confirmado: {pecas}. {conta} {pix} Assim que o pagamento cair, eu separo.' },
  Pago: { faz: 'Separar', nome: 'Pago', vai: 'Separando', bt: 'Começar a separar', msg: 'Oi, {cliente}! Pagamento do pedido {pedido} recebido. Valeu pela compra! Já vou separar suas peças.' },
  Separando: { faz: 'Enviar', nome: 'Em separação', vai: 'Enviado', bt: 'Registrar envio', msg: 'Oi, {cliente}! Seu pedido {pedido} está sendo separado. Aviso quando sair. Envio: {envio}.' },
  Enviado: { nome: 'Enviado', msg: 'Oi, {cliente}! Seu pedido {pedido} já saiu. Envio: {envio}. {rastreio} Boas vendas!' },
  Cancelado: { nome: 'Cancelado', msg: 'Oi, {cliente}! Seu pedido {pedido} foi cancelado. Se quiser refazer, é só me chamar.' },
};
const preenche = (m, o) => {
  const l = db.loja, f = o.envio?.frete, dia = d => d ? d.split('-').reverse().slice(0, 2).join('/') : '';
  const v = { cliente: o.cli, pedido: o.n, pecas: pcs(o.q), total: brl(totalFinal(o)), envio: o.env, conta: f ? `Peças ${brl(o.total)} mais frete ${brl(f)}, total de ${brl(totalFinal(o))}.` : `Total de ${brl(o.total)}, mais o frete a combinar.`, pix: l.pix && o.pag === 'Pix' ? `Chave Pix: ${l.pix}${l.pixNome ? ' (' + l.pixNome + ')' : ''}.` : `Pagamento: ${o.pag}.`,
    rastreio: [o.envio?.saida && `Saída: ${dia(o.envio.saida)}.`, o.envio?.rastreio && `Rastreio: ${o.envio.rastreio}.`, /^https/.test(o.envio?.comp || '') && `Comprovante: ${o.envio.comp}`].filter(Boolean).join(' ') };
  return m.replace(/\{(\w+)\}/g, (a, k) => k in v ? k === 'rastreio' || k === 'pix' ? v[k] : limpo(v[k]) : a).replace(/ {2,}/g, ' ').trim();
};
const ABAS = [['inicio', 'Início', 'casa'], ['pedidos', 'Pedidos', 'lista'], ['envios', 'Envios', 'caminhao'], ['pecas', 'Peças', 'peca'], ['vendas', 'Vendas', 'grafico'], ['clientes', 'Clientes', 'gente'], ['ajustes', 'Loja', 'loja']];
let aba = 'inicio', fst = '', bus = '', busP = '', fPeca = '', per = 'mes', ultimoVisto = null;

const dia0 = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return +d; };
const mes0 = () => { const d = new Date(); return +new Date(d.getFullYear(), d.getMonth(), 1); };
const pagos = desde => db.pedidos.filter(o => PAGAS.includes(o.st) && o.pagoEm >= desde);
const valor = l => cent(l.reduce((s, o) => s + o.total, 0)), qtd = l => l.reduce((s, o) => s + o.q, 0);
const quando = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const linhasSep = o => o.itens.map(i => [i.nome + (i.ref ? ', ref. ' + i.ref : ''), i.g.map(([, n, t, q]) => `${n}, tamanho ${t}: ${pcs(q)}`)]);
const nSep = o => o.itens.reduce((s, i) => s + i.g.length, 0);
const listaSep = o => { let k = 0; return linhasSep(o).map(([n, l]) => `<h4>${esc(n)}</h4><ul class="sep">${l.map(x => `<li><label><input type="checkbox" data-sp="${esc(o.id)}" data-k="${k}" ${o.sep.includes(k++) ? 'checked' : ''}><span>${esc(x)}</span></label></li>`).join('')}</ul>`).join(''); };
const resSep = o => `Lista de separação (${o.sep.length} de ${nSep(o)})`;

const cartao = (o, mini) => `<article class="od"><div class="r"><div><h3>${esc(o.cli)}</h3><p class="sm">Pedido ${o.n}${o.ex ? ' (exemplo)' : ''}, ${quando(o.data)}, ${esc(o.cid)}</p></div><span class="et ${o.st}">${ET[o.st].nome}</span></div>
<p class="val"><b>${brl(o.total)}</b> ${pcs(o.q)}${o.envio?.frete ? `, frete ${brl(o.envio.frete)}` : ''}</p><p class="sm">${esc(o.env)}${o.vend ? `. Vendedora: ${esc(o.vend)}` : ''}${o.motivo ? `. ${esc(o.motivo)}` : ''}</p>${o.obs ? `<p class="av">${esc(o.obs)}</p>` : ''}
${mini ? '' : `<div class="acoes">${ET[o.st].vai ? `<button class="b" ${o.st === 'Separando' ? 'data-env' : 'data-vai'}="${esc(o.id)}">${ET[o.st].bt}</button>` : ''}<button class="b o" data-av="${esc(o.id)}">${ic('zap')} Avisar cliente</button></div>
<details ${o.st === 'Separando' ? 'open' : ''}><summary data-rs="${esc(o.id)}">${resSep(o)}</summary>${listaSep(o)}</details><details><summary>Mais opções</summary><pre>${negrito(textoPedido(o, db.loja))}</pre><div class="fim"><button class="lk" data-env="${esc(o.id)}">Frete e envio</button><button class="lk" data-et="${esc(o.id)}">Imprimir etiqueta</button><button class="lk" data-rp="${esc(o.id)}">Link para repetir pedido</button></div><div class="fim"><label class="f">Mudar etapa<select data-st="${esc(o.id)}">${Object.keys(ET).map(x => `<option value="${x}" ${x === o.st ? 'selected' : ''}>${ET[x].nome}</option>`).join('')}</select></label>${o.st === 'Cancelado' ? `<button class="lk" data-do="${esc(o.id)}">Excluir pedido</button>` : ''}</div></details>`}</article>`;

const clientes = () => { const m = {}; db.pedidos.forEach(o => { const k = o.zap || nz(o.cli + '|' + o.cid), c = m[k] ??= { k, n: o.cli, cid: o.cid, zap: o.zap, l: [] }; c.l.push(o); }); return Object.values(m).map(c => ({ ...c, pg: c.l.filter(o => PAGAS.includes(o.st)) })).map(c => ({ ...c, v: valor(c.pg), ult: Math.max(...c.l.map(o => o.data)) })).sort((a, b) => b.v - a.v); };
const alertas = () => db.pecas.filter(p => p.ativo).flatMap(p => { const s = situacao(p); return [...s.fora, ...s.baixo].map(x => ({ p, ...x })); }).sort((a, b) => a.d - b.d);
const grupos = () => { const m = {}; db.pedidos.filter(o => ['Pago', 'Separando'].includes(o.st)).forEach(o => (m[nz(o.env)] ??= { n: o.env, l: [] }).l.push(o)); return Object.values(m).sort((a, b) => b.l.length - a.l.length); };

const TELA = {
  inicio() {
    const h = pagos(dia0(0)), n = k => db.pedidos.filter(o => o.st === k).length, al = alertas(), ab = db.pedidos.filter(o => o.st === 'Confirmado'), gs = grupos();
    return `<div class="hoje"><div><span>Vendido hoje</span><b>${brl(valor(h))}</b><small>${nPed(h.length)}, ${pcs(qtd(h))}</small></div><div><span>Falta receber</span><b>${brl(valor(ab))}</b><small>${nPed(ab.length)}</small></div></div>
    <h2>O que fazer agora</h2><div class="faz">${FAZER.map(k => `<button data-ir="${k}"><b class="${n(k) ? k : ''}">${n(k)}</b><span>${ET[k].faz}</span></button>`).join('')}</div>
    <div class="col2"><section><div class="hd"><h2>Para despachar</h2><button class="lk" data-t="envios">Ver envios</button></div>${gs.slice(0, 4).map(g => `<div class="ln"><span>${esc(g.n)}</span><b>${nPed(g.l.length)}</b></div>`).join('') || '<p class="vazio">Nada para despachar agora.</p>'}</section>
    <section><div class="hd"><h2>Repor estoque</h2><button class="lk" data-alerta>Ver peças</button></div>${al.slice(0, 5).map(x => `<div class="ln"><span>${esc(x.p.nome)}<br><small>${esc(x.c.nome)}, ${esc(x.t)}</small></span><b class="${x.d ? 'pouco' : 'zero'}">${x.d ? `só ${x.d}` : 'esgotado'}</b></div>`).join('') || '<p class="vazio">Nenhuma peça acabando.</p>'}</section></div>`;
  },
  pedidos() {
    const n = k => db.pedidos.filter(o => o.st === k).length;
    return `<div class="chips">${[['', 'Em aberto', FAZER.reduce((s, k) => s + n(k), 0)], ...FAZER.map(k => [k, ET[k].faz, n(k)]), ['Enviado', 'Enviados', n('Enviado')], ['Cancelado', 'Cancelados', n('Cancelado')], ['tudo', 'Todos', db.pedidos.length]].map(([k, x, q]) => `<button data-fs="${k}" aria-pressed="${fst === k}">${x} <b>${q}</b></button>`).join('')}</div><input class="busca" id="pBus" type="search" placeholder="Buscar cliente, cidade ou número" aria-label="Buscar pedido" value="${esc(bus)}"><div id="lsP" class="cards"></div>`;
  },
  envios() {
    const gs = grupos(), en = db.pedidos.filter(o => o.st === 'Enviado').slice(0, 15);
    return `<div class="hd"><h2>Para despachar</h2>${gs.length ? `<button class="b o" data-impenv>${ic('imprimir')} Imprimir lista</button>` : ''}</div>${gs.map(g => `<section class="gr"><div class="hd"><h3>${esc(g.n)}</h3><span class="sm">${nPed(g.l.length)}, ${pcs(qtd(g.l))}</span></div>${g.l.map(o => `<div class="ln"><span><b>${esc(o.cli)}</b>, pedido ${o.n}<br><small>${esc(o.cid)}. ${pcs(o.q)}. ${o.sep.length === nSep(o) ? 'Tudo separado' : `Separadas ${o.sep.length} de ${nSep(o)} linhas`}</small></span><span class="ac"><button class="lk" data-et="${esc(o.id)}">Etiqueta</button><button class="lk" data-env="${esc(o.id)}">Registrar envio</button></span></div>`).join('')}</section>`).join('') || '<p class="vazio">Nada para despachar. Pedidos pagos aparecem aqui, juntos por excursão ou transportadora.</p>'}
    <h2>Enviados</h2>${en.map(o => `<div class="ln"><span><b>${esc(o.cli)}</b>, pedido ${o.n}<br><small>${esc(o.env)}${o.envio?.rastreio ? `. Rastreio ${esc(o.envio.rastreio)}` : ''}</small></span><span class="ac"><button class="lk" data-env="${esc(o.id)}">Dados do envio</button><button class="lk" data-av="${esc(o.id)}">Avisar</button></span></div>`).join('') || '<p class="vazio">Nenhum envio ainda.</p>'}`;
  },
  pecas() {
    const nb = db.pecas.filter(p => { const s = situacao(p); return s.baixo.length || s.fora.length; }).length;
    return `<div class="hd"><div class="chips">${[['', 'Todas', db.pecas.length], ['baixo', 'Repor', nb], ['off', 'Escondidas', db.pecas.filter(p => !p.ativo).length]].map(([k, x, q]) => `<button data-fp="${k}" aria-pressed="${fPeca === k}">${x} <b>${q}</b></button>`).join('')}</div><button class="b" data-novo>Cadastrar peça</button></div><input class="busca" id="eBus" type="search" placeholder="Buscar nome ou referência" aria-label="Buscar peça" value="${esc(busP)}"><div id="lsE"></div>`;
  },
  vendas() {
    const de = { hoje: dia0(0), sete: dia0(6), mes: mes0(), tudo: 0 }[per], l = pagos(de), r = {}, vd = {}; l.forEach(o => { o.itens.forEach(x => r[x.nome] = (r[x.nome] || 0) + x.q); const v = vd[o.vend || 'Sem vendedora'] ??= { q: 0, v: 0 }; v.q++; v.v = cent(v.v + o.total); });
    const top = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 6), ve = Object.entries(vd).sort((a, b) => b[1].v - a[1].v);
    return `<div class="chips">${[['hoje', 'Hoje'], ['sete', '7 dias'], ['mes', 'Este mês'], ['tudo', 'Tudo']].map(([k, n]) => `<button data-per="${k}" aria-pressed="${per === k}">${n}</button>`).join('')}</div><div class="hoje"><div><span>Vendas pagas</span><b>${brl(valor(l))}</b><small>${nPed(l.length)}, ${pcs(qtd(l))}</small></div><div><span>Valor médio por pedido</span><b>${brl(l.length ? valor(l) / l.length : 0)}</b><small>sem o frete</small></div></div>
    <button class="b o" data-csv>Baixar planilha</button><p class="sm">Contam só pedidos marcados como pagos.${db.pedidos.some(o => o.ex) ? ' Inclui os pedidos de exemplo.' : ''}</p>
    <div class="col2"><section><h2>Peças mais vendidas</h2>${top.map(([n, q]) => `<div class="ln"><span>${esc(n)}</span><b>${pcs(q)}</b></div>`).join('') || '<p class="vazio">Sem vendas pagas neste período.</p>'}</section><section><h2>Por vendedora</h2>${ve.map(([n, x]) => `<div class="ln"><span>${esc(n)}<br><small>${nPed(x.q)}</small></span><b>${brl(x.v)}</b></div>`).join('') || '<p class="vazio">Sem vendas pagas neste período.</p>'}</section></div>`;
  },
  clientes() { return `<input class="busca" id="cBus" type="search" placeholder="Buscar cliente ou cidade" aria-label="Buscar cliente"><div id="lsC"></div>`; },
  ajustes() {
    const l = db.loja, ln = link();
    return `<form class="cfg" id="fL"><section><h2>Link da loja</h2><p class="lnk">${esc(ln)}</p><button type="button" class="b o" data-cp="${esc(ln)}">${ic('copiar')} Copiar link</button></section>
    <section class="fs"><h2>Identidade</h2><label class="f">Nome da loja<input id="lNome" required maxlength="40" value="${esc(l.nome)}"></label><label class="f">Frase da capa<input id="lFrase" required maxlength="60" value="${esc(l.frase)}"></label>
    <div class="duo">${[['logo', 'Logo'], ['banner', 'Foto da capa']].map(([k, n]) => `<div class="im"><span class="f">${n}</span><span class="qd">${urlFoto(l[k]) ? `<img src="${esc(l[k])}" alt="">` : 'Sem foto'}</span><label class="lk up">${l[k] ? 'Trocar' : 'Colocar'}<input type="file" accept="image/*" data-img="${k}" aria-label="${n}"></label>${l[k] ? `<button type="button" class="lk" data-semimg="${k}">Tirar</button>` : ''}</div>`).join('')}</div>
    <div><span class="f">Cor da loja</span><div class="pal">${CORES.map(([h, n]) => `<button type="button" data-cor="${h}" aria-label="${n}" aria-pressed="${h === l.cor}" style="background:${h}"></button>`).join('')}<label class="outra" title="Outra cor"><input type="color" id="lCor" value="${hex(l.cor)}" aria-label="Outra cor"></label></div></div></section>
    <section class="fs"><h2>Atendimento</h2><label class="f">WhatsApp que recebe os pedidos, com DDD<input id="lZap" required inputmode="tel" value="${esc(fone(l.zap))}"></label><label class="f">Cidade<input id="lCid" maxlength="60" value="${esc(l.cidade)}"></label><div class="duo"><label class="f">Chave Pix<input id="lPix" maxlength="80" placeholder="Opcional" value="${esc(l.pix)}"></label><label class="f">Nome que aparece no Pix<input id="lPixN" maxlength="60" placeholder="Opcional" value="${esc(l.pixNome)}"></label></div></section>
    <section class="fs"><h2>Regras do pedido</h2><div class="duo"><label class="f">Mínimo de peças<input id="lMp" inputmode="numeric" value="${l.minP || 0}"></label><label class="f">Valor mínimo (R$)<input id="lMv" inputmode="decimal" value="${v2(l.minV) || '0'}"></label></div><label class="f">Reservar as peças por quantas horas<input id="lRes" inputmode="numeric" value="${l.reservaH || 0}"></label><p class="sm">Pedido que você não confirmar nesse prazo é cancelado e as peças voltam para a loja. Use 0 para reservar sem prazo.</p>
    <span class="f">Desconto por quantidade</span>${(l.descontos || []).map((d, i) => `<div class="row"><label class="f">A partir de (peças)<input data-dm="${i}" inputmode="numeric" value="${d.min}"></label><label class="f">Desconto (%)<input data-dp="${i}" inputmode="decimal" value="${d.pct}"></label><button type="button" class="x" data-tira="descontos" data-i="${i}" aria-label="Tirar desconto">${ic('x')}</button></div>`).join('')}<button type="button" class="lk" data-mais="descontos">Adicionar desconto</button></section>
    <section class="fs"><h2>Vendedoras</h2><p class="sm">Cada uma tem um link próprio. O pedido chega com o nome dela e, se tiver número, no WhatsApp dela.</p>${(l.vendedoras || []).map((v, i) => `<div class="row"><label class="f">Nome<input data-vn="${i}" maxlength="30" value="${esc(v.nome)}"></label><label class="f">WhatsApp<input data-vz="${i}" inputmode="tel" placeholder="Usa o da loja" value="${esc(v.zap ? fone(v.zap) : '')}"></label><button type="button" class="x" data-tira="vendedoras" data-i="${i}" aria-label="Tirar vendedora">${ic('x')}</button><button type="button" class="lk" data-cp="${esc(link({ v: v.id }))}">Copiar link de ${esc(v.nome || 'nova vendedora')}</button></div>`).join('')}<button type="button" class="lk" data-mais="vendedoras">Adicionar vendedora</button></section>
    <section class="fs"><h2>Respostas prontas</h2><p class="sm">Aparecem ao avisar a cliente. Pode usar {cliente}, {pedido}, {pecas}, {total}, {pix} e {envio}.</p>${(l.respostas || []).map((r, i) => `<div class="row um"><label class="f">Título<input data-rt="${i}" maxlength="40" value="${esc(r.t)}"></label><button type="button" class="x" data-tira="respostas" data-i="${i}" aria-label="Tirar resposta">${ic('x')}</button><label class="f">Mensagem<textarea data-rm="${i}" rows="3" maxlength="500">${esc(r.m)}</textarea></label></div>`).join('')}<button type="button" class="lk" data-mais="respostas">Adicionar resposta</button></section>
    <div class="ft"><span class="sm">${ONLINE ? '' : 'Demonstração: salvo só neste aparelho.'}</span><button class="b">Salvar loja</button></div>${ONLINE ? '' : '<button type="button" class="lk" data-reset>Voltar aos dados de exemplo</button>'}</form>`;
  },
};
const LISTA = {
  pedidos() { const b = nz(bus), l = db.pedidos.filter(o => b ? nz(`${o.n} ${o.cli} ${o.cid} ${o.env}`).includes(b) : fst === 'tudo' || (fst ? o.st === fst : FAZER.includes(o.st))); $('#lsP').innerHTML = l.slice(0, 100).map(o => cartao(o)).join('') || `<p class="vazio">${db.pedidos.length ? 'Nenhum pedido aqui.' : 'Nenhum pedido ainda. Mande o link da loja para suas clientes.'}</p>`; },
  pecas() { const b = nz(busP), l = db.pecas.filter(p => { const s = situacao(p); return (!b || nz(p.nome + ' ' + p.ref).includes(b)) && (!fPeca || (fPeca === 'off' ? !p.ativo : s.baixo.length || s.fora.length)); }); $('#lsE').innerHTML = l.map(p => { const s = situacao(p); return `<div class="li"><span class="pic">${fig(p)}</span><div><h3>${esc(p.nome)}</h3><p class="sm">${p.ref ? `Ref. ${esc(p.ref)}, ` : ''}${brl(p.preco)}</p><p class="est">${!p.ativo ? 'Escondida da loja. ' : ''}${s.livre ? 'Sem controle de quantidade' : `<b>${s.total}</b> ${s.total === 1 ? 'disponível' : 'disponíveis'}`}${s.fora.length ? `, <b class="zero">${s.fora.length} ${s.fora.length === 1 ? 'esgotado' : 'esgotados'}</b>` : ''}${s.baixo.length ? `, <b class="pouco">${s.baixo.length} acabando</b>` : ''}</p></div><div class="ac"><button class="lk" data-es="${esc(p.id)}">${p.ativo ? 'Esconder' : 'Mostrar'}</button><button class="lk" data-ep="${esc(p.id)}">Editar</button></div></div>`; }).join('') || '<p class="vazio">Nenhuma peça aqui.</p>'; },
  clientes() { const b = nz($('#cBus')?.value), l = clientes().filter(c => !b || nz(c.n + ' ' + c.cid).includes(b)); $('#lsC').innerHTML = l.map(c => `<button class="ln" data-cl="${esc(c.k)}"><span><b>${esc(c.n)}</b><br><small>${esc(c.cid)}. Último pedido em ${new Date(c.ult).toLocaleDateString('pt-BR')}</small></span><span class="dir"><b>${brl(c.v)}</b><br><small>${nPed(c.pg.length)} ${c.pg.length === 1 ? 'pago' : 'pagos'}</small></span></button>`).join('') || '<p class="vazio">As clientes aparecem depois do primeiro pedido.</p>'; },
};
function painel() {
  const bt = ([k, n, i]) => `<button data-t="${k}" ${aba === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></button>`, mais = ['vendas', 'clientes', 'ajustes'].includes(aba);
  $('#menu').innerHTML = ABAS.map(bt).join(''); $('#pe').innerHTML = ABAS.slice(0, 4).map(bt).join('') + `<button data-mais ${mais ? 'aria-current="page"' : ''}>${ic('mais')}<span>Mais</span></button>`;
  $('#pTit').textContent = ABAS.find(a => a[0] === aba)[1]; $('#pLoja').textContent = db.loja.nome; $('#sair').hidden = !ONLINE; $('#pan').innerHTML = TELA[aba](); LISTA[aba]?.(); document.title = 'Painel | ' + db.loja.nome;
}
const vaiAba = t => { aba = t; painel(); scrollTo(0, 0); };

/* ---------- Avisar cliente, envio, etiqueta ---------- */
function avisa(o, k = -1) {
  const op = [['Situação do pedido', ET[o.st].msg], ...(db.loja.respostas || []).map(r => [r.t, r.m])], m = preenche(op[k + 1][1], o);
  abrir('#dA', `<div class="sh">${topo(`Mensagem para ${esc(o.cli)}`)}<div class="ops">${op.map(([t], i) => `<button data-resp="${i - 1}" data-o="${esc(o.id)}" aria-pressed="${i - 1 === k}">${esc(t)}</button>`).join('')}</div><label class="f">Mensagem<textarea id="aMsg" rows="6">${esc(m)}</textarea></label><div class="fs">${o.zap ? `<a class="b full verde" id="aIr" target="_blank" rel="noopener noreferrer" href="${esc(waLink(o.zap, m))}">${ic('zap')} Abrir no WhatsApp</a>` : '<p class="av">Pedido de exemplo, sem WhatsApp de verdade. Num pedido real, aqui aparece o botão que abre a conversa da cliente.</p>'}</div></div>`, 'n');
  $('#aMsg').oninput = e => { if ($('#aIr')) $('#aIr').href = waLink(o.zap, e.target.value); };
}
$('#dA').addEventListener('click', e => { const b = e.target.closest('[data-resp]'); if (b) avisa(ped(b.dataset.o), +b.dataset.resp); });
let compNovo;
function abreEnvio(o) {
  const v = o.envio || {}, h = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), pode = ['Pago', 'Separando'].includes(o.st); compNovo = v.comp || '';
  abrir('#dA', `<form class="sh fs" id="fV" data-o="${esc(o.id)}">${topo(`Envio do pedido ${o.n}`)}<p>${esc(o.cli)}, ${esc(o.cid)}<br>${esc(o.env)}</p><div class="duo"><label class="f">Frete (R$)<input id="vF" inputmode="decimal" value="${v2(v.frete)}" placeholder="0,00"></label><label class="f">Data de saída<input id="vS" type="date" value="${esc(v.saida || (pode ? h : ''))}"></label></div><label class="f">Código de rastreio ou nota da transportadora<input id="vR" maxlength="60" value="${esc(v.rastreio)}" placeholder="Opcional"></label><div class="im"><span class="f">Foto do comprovante</span><span class="qd" id="vQ">${urlFoto(compNovo) ? `<img src="${esc(compNovo)}" alt="Comprovante">` : 'Sem foto'}</span><label class="lk up">Colocar foto<input type="file" accept="image/*" id="vC" aria-label="Foto do comprovante"></label></div>${pode ? '<button class="b full" value="enviar">Salvar e marcar como enviado</button><button class="b o full" value="so">Só salvar</button>' : '<button class="b full" value="so">Salvar</button>'}</form>`, 'n');
}
$('#dA').addEventListener('change', e => { if (e.target.id === 'vC' && e.target.files[0]) ocupa(e.target, async () => { aviso('Enviando foto...'); compNovo = await preparaFoto(e.target.files[0]); $('#vQ').innerHTML = `<img src="${esc(compNovo)}" alt="Comprovante">`; aviso('Foto pronta. Agora salve.'); }); });
$('#dA').addEventListener('submit', e => { if (e.target.id !== 'fV') return; e.preventDefault(); const id = e.target.dataset.o, env = e.submitter?.value === 'enviar'; ocupa(e.submitter, async () => { await API.salvarPedido(id, { st: env ? 'Enviado' : null, envio: { frete: num($('#vF').value), saida: $('#vS').value, rastreio: $('#vR').value.trim(), comp: compNovo } }); $('#dA').close(); painel(); if (env) avisa(ped(id)); else aviso('Envio salvo'); }); });
function imprime(html) { $('#imp').innerHTML = html; const im = $$('#imp img'); Promise.all(im.map(i => i.decode().catch(() => {}))).then(() => print()); }
const etiqueta = o => `<div class="etq"><p>${esc(db.loja.nome)}, ${esc(fone(db.loja.zap))}</p><h1>${esc(o.cli)}</h1><h2>${esc(o.cid)}</h2><p class="g">${esc(o.env)}</p><p>${o.zap ? 'WhatsApp ' + esc(fone(o.zap)) + '<br>' : ''}Pedido ${o.n}, ${pcs(o.q)}</p><p>Volume ____ de ____</p></div>`;
const folhaEnvios = () => `<h1>${esc(db.loja.nome)}, envios de ${new Date().toLocaleDateString('pt-BR')}</h1>${grupos().map(g => `<h2>${esc(g.n)}</h2><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Cidade</th><th>Peças</th><th>Volumes</th><th>Entregue</th></tr></thead><tbody>${g.l.map(o => `<tr><td>${o.n}</td><td>${esc(o.cli)}</td><td>${esc(o.cid)}</td><td>${o.q}</td><td></td><td></td></tr>`).join('')}</tbody></table>`).join('')}`;
function abreCliente(k) { const c = clientes().find(x => x.k === k); if (!c) return; abrir('#dA', `<div class="sh">${topo(esc(c.n))}<p>${esc(c.cid)}${c.zap ? ', ' + esc(fone(c.zap)) : ''}</p><p class="val"><b>${brl(c.v)}</b> em ${nPed(c.pg.length)} ${c.pg.length === 1 ? 'pago' : 'pagos'}</p>${c.zap ? `<a class="b full verde" target="_blank" rel="noopener noreferrer" href="${esc(waLink(c.zap, `Oi, ${limpo(c.n)}!`))}">${ic('zap')} Conversar</a>` : ''}<h3 class="fh">Pedidos</h3>${c.l.map(o => `<div class="ln"><span><b>Pedido ${o.n}</b>, ${new Date(o.data).toLocaleDateString('pt-BR')}<br><small>${pcs(o.q)}, ${brl(o.total)}. ${ET[o.st].nome}</small></span><button class="lk" data-rp="${esc(o.id)}">Repetir</button></div>`).join('')}</div>`, 'n'); }
function linkRepetir(o) {
  const url = link({ rep: JSON.stringify(o.itens.flatMap(i => i.g.map(([c, , t, q]) => [i.peca, c, t, q]))) }), m = `Oi, ${limpo(o.cli)}! Quer repetir seu último pedido? É só abrir, conferir e fechar: ${url}`;
  abrir('#dA', `<div class="sh">${topo('Repetir pedido')}<p>A cliente abre este link com as ${pcs(o.q)} já na sacola. O que estiver esgotado sai sozinho.</p><div class="fs">${o.zap ? `<a class="b full verde" target="_blank" rel="noopener noreferrer" href="${esc(waLink(o.zap, m))}">${ic('zap')} Mandar no WhatsApp</a>` : ''}<button class="b o full" data-cp="${esc(url)}">${ic('copiar')} Copiar link</button></div></div>`, 'n');
}
$('#dA').addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.rp) linkRepetir(ped(b.dataset.rp)); else if (b?.dataset.cp) copiar(b.dataset.cp, 'Link copiado'); else if (b?.dataset.t) { $('#dA').close(); vaiAba(b.dataset.t); } });
function planilha() {
  const de = { hoje: dia0(0), sete: dia0(6), mes: mes0(), tudo: 0 }[per], c = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const l = [['Pedido', 'Data do pagamento', 'Cliente', 'Cidade', 'WhatsApp', 'Vendedora', 'Etapa', 'Referência', 'Peça', 'Cor', 'Tamanho', 'Quantidade', 'Preço por peça', 'Desconto do pedido', 'Total do pedido', 'Frete', 'Envio'], ...pagos(de).flatMap(o => o.itens.flatMap(i => i.g.map(([, n, t, q]) => [o.n, new Date(o.pagoEm).toLocaleDateString('pt-BR'), o.cli, o.cid, o.zap ? fone(o.zap) : '', o.vend, ET[o.st].nome, i.ref, i.nome, n, t, q, v2(i.preco), v2(o.desc) || '0,00', v2(o.total), v2(o.envio?.frete) || '0,00', o.env])))];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(x => x.map(c).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = `vendas-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- Cliques do painel ---------- */
const colheLoja = () => {
  const l = structuredClone(db.loja), v = id => $(id).value.trim();
  Object.assign(l, { nome: v('#lNome') || l.nome, frase: v('#lFrase'), cidade: v('#lCid'), pix: v('#lPix'), pixNome: v('#lPixN'), minP: Math.floor(num(v('#lMp'))), minV: num(v('#lMv')), reservaH: Math.floor(num(v('#lRes'))) }); l.zapTx = v('#lZap');
  $$('[data-dm]').forEach(e => l.descontos[e.dataset.dm].min = Math.floor(num(e.value))); $$('[data-dp]').forEach(e => l.descontos[e.dataset.dp].pct = Math.min(90, num(e.value)));
  $$('[data-vn]').forEach(e => l.vendedoras[e.dataset.vn].nome = e.value.trim()); $$('[data-vz]').forEach(e => l.vendedoras[e.dataset.vz].zap = e.value.trim());
  $$('#fL [data-rt]').forEach(e => l.respostas[e.dataset.rt].t = e.value.trim()); $$('#fL [data-rm]').forEach(e => l.respostas[e.dataset.rm].m = e.value.trim());
  return l;
};
async function salvaLoja(mudar) {
  const l = colheLoja(); mudar?.(l); const z = zapOk(l.zapTx); if (!z) throw Error('Confira o WhatsApp da loja: DDD mais o número.'); l.zap = z; delete l.zapTx;
  l.descontos = l.descontos.filter(d => d.min > 0 && d.pct > 0).sort((a, b) => a.min - b.min); l.respostas = l.respostas.filter(r => r.t && r.m);
  l.vendedoras = l.vendedoras.filter(v => v.nome).map(v => { const z = v.zap ? zapOk(v.zap) : ''; if (v.zap && !z) throw Error(`Confira o WhatsApp de ${v.nome}.`); return { ...v, zap: z }; });
  await API.salvarLoja(l); marca(); const y = scrollY; painel(); scrollTo(0, y); aviso('Loja salva');
}
const etapa = (b, id, st) => ocupa(b, async () => { await API.salvarPedido(id, { st }); painel(); aviso(`Pedido ${ped(id)?.n}: ${ET[st].nome.toLowerCase()}`); });
const marcaSep = e => { const d = e.target.dataset, o = ped(d.sp), k = +d.k, antes = o.sep; o.sep = e.target.checked ? [...antes, k] : antes.filter(x => x !== k); $$(`[data-rs="${o.id}"]`).forEach(x => x.textContent = resSep(o)); API.salvarPedido(o.id, { sep: o.sep }).catch(x => { o.sep = antes; e.target.checked = antes.includes(k); aviso(x.message); }); };
$('#painel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.t) vaiAba(d.t);
  else if ('mais' in d && !d.mais) abrir('#dA', `<div class="sh menu2">${topo('Mais')}${ABAS.slice(4).map(([k, n, i]) => `<button data-t="${k}">${ic(i)} ${n}</button>`).join('')}<a href="#loja" data-x>${ic('sacola')} Ver a loja</a>${ONLINE ? `<button onclick="saiPainel()">${ic('sair')} Sair do painel</button>` : ''}</div>`, 'n');
  else if (d.ir) { fst = d.ir; bus = ''; vaiAba('pedidos'); } else if ('alerta' in d) { fPeca = 'baixo'; vaiAba('pecas'); }
  else if ('fs' in d) { fst = d.fs; bus = ''; const x = $('.chips').scrollLeft; painel(); $('.chips').scrollLeft = x; } else if ('fp' in d) { fPeca = d.fp; painel(); } else if (d.per) { per = d.per; painel(); }
  else if (d.vai) etapa(b, d.vai, ET[ped(d.vai).st].vai); else if (d.env) abreEnvio(ped(d.env)); else if (d.av) avisa(ped(d.av)); else if (d.et) imprime(etiqueta(ped(d.et))); else if (d.rp) linkRepetir(ped(d.rp)); else if (d.cl) abreCliente(d.cl);
  else if (d.do) { if (confirma(b, 'Toque de novo para excluir')) ocupa(b, async () => { await API.excluirPedido(d.do); painel(); }); }
  else if ('impenv' in d) imprime(folhaEnvios()); else if ('csv' in d) planilha(); else if (d.cp) copiar(d.cp, 'Link copiado');
  else if ('novo' in d) editor(); else if (d.ep) editor(d.ep); else if (d.es) ocupa(b, async () => { const p = peca(d.es); await API.salvarPeca({ ...p, ativo: !p.ativo }, {}); painel(); });
  else if (d.cor) ocupa(b, () => salvaLoja(l => l.cor = d.cor)); else if (d.semimg) ocupa(b, () => salvaLoja(l => l[d.semimg] = ''));
  else if (d.mais) { const l = colheLoja(); l[d.mais].push({ descontos: { min: '', pct: '' }, vendedoras: { id: novoId().slice(0, 8), nome: '', zap: '' }, respostas: { t: '', m: '' } }[d.mais]); rascunho(l); }
  else if (d.tira) { const l = colheLoja(); l[d.tira].splice(+d.i, 1); rascunho(l); }
  else if ('reset' in d && confirma(b, 'Toque de novo: apaga tudo que você mudou')) { localStorage.removeItem(K); bag = {}; mudaBag(); API.painel().then(() => { marca(); painel(); scrollTo(0, 0); aviso('Dados de exemplo de volta'); }); }
});
// Redesenha o formulário com linhas a mais ou a menos, sem gravar ainda
function rascunho(l) { const real = db.loja, y = scrollY; db.loja = { ...l, zap: l.zapTx }; $('#pan').innerHTML = TELA.ajustes(); db.loja = { ...real, descontos: l.descontos, vendedoras: l.vendedoras, respostas: l.respostas }; scrollTo(0, y); }
$('#pan').addEventListener('input', e => { if (e.target.id === 'pBus') { bus = e.target.value; LISTA.pedidos(); } if (e.target.id === 'eBus') { busP = e.target.value; LISTA.pecas(); } if (e.target.id === 'cBus') LISTA.clientes(); });
$('#pan').addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.st) ocupa(t, () => API.salvarPedido(d.st, { st: t.value }).then(() => aviso('Etapa atualizada')).finally(painel)); else if (d.sp) marcaSep(e); else if (d.img && t.files[0]) ocupa(t, async () => { aviso('Enviando foto...'); const u = await preparaFoto(t.files[0], d.img === 'logo' ? 400 : 1400); await salvaLoja(l => l[d.img] = u); }); else if (t.id === 'lCor') ocupa(t, () => salvaLoja(l => l.cor = t.value)); });
$('#pan').addEventListener('submit', e => { e.preventDefault(); ocupa(e.submitter, () => salvaLoja()); });

/* ---------- Editor de peça ---------- */
let ed, est;      // est = quantidades mexidas nesta edição
function editor(id) { ed = id ? structuredClone(peca(id)) : { id: '', ref: '', nome: '', cat: 'Vestidos', gen: 'Feminino', tag: '', preco: 0, de: 0, revenda: 0, info: '', video: '', tams: ['P', 'M', 'G', 'GG'], medidas: {}, grade: null, cores: [{ id: 'c1', nome: 'Preto', hex: '#1f1c22', fotos: [] }], est: {}, ativo: true }; est = {}; desenhaEd(); }
function desenhaEd(manter) {
  const y = manter ? $('#dE').scrollTop : 0, q = (c, t) => { const k = chaveEst(c, t); return k in est ? est[k] ?? '' : ed.est[k]?.q ?? ''; };
  abrir('#dE', `<form class="sh fs" id="fE">${topo(ed.id ? 'Editar peça' : 'Cadastrar peça')}
  <label class="f">Nome<input id="eNome" required maxlength="60" value="${esc(ed.nome)}"></label><div class="duo"><label class="f">Preço no atacado<input id="ePreco" required inputmode="decimal" placeholder="49,90" value="${v2(ed.preco)}"></label><label class="f">Sugestão de revenda<input id="eRev" inputmode="decimal" placeholder="Opcional" value="${v2(ed.revenda)}"></label></div>
  <div class="duo"><label class="f">Categoria<input id="eCat" required maxlength="30" list="lc" value="${esc(ed.cat)}"><datalist id="lc">${[...new Set(db.pecas.map(p => p.cat))].map(c => `<option value="${esc(c)}">`).join('')}</datalist></label><label class="f">Tamanhos<input id="eTam" required value="${esc(ed.tams.join(', '))}"></label></div>
  <h3 class="fh">Cores, fotos e estoque</h3><p class="sm">Escreva quantas peças tem de cada tamanho. Deixe vazio para não controlar e use 0 para esgotado.</p>
  ${ed.cores.map((c, i) => `<div class="ec"><div class="l1"><input type="color" data-h="${i}" value="${hex(c.hex)}" aria-label="Tom da cor"><label class="f">Nome da cor<input data-n="${i}" required maxlength="24" value="${esc(c.nome)}"></label><button type="button" class="x" data-rc="${i}" aria-label="Remover cor" ${ed.cores.length < 2 ? 'disabled' : ''}>${ic('x')}</button></div><div class="fts">${c.fotos.map((f, k) => `<span class="pic"><img src="${esc(urlFoto(f))}" alt=""><button type="button" data-rf="${i}" data-k="${k}" aria-label="Tirar foto">${ic('x')}</button></span>`).join('')}<label class="add up">+<br>foto<input type="file" accept="image/*" multiple data-f="${i}" aria-label="Fotos da cor ${esc(c.nome)}"></label></div><div class="qts">${ed.tams.map(t => { const r = ed.est[chaveEst(c, t)]?.r; return `<label>${esc(t)}<input inputmode="numeric" maxlength="4" data-q="${esc(chaveEst(c, t))}" value="${q(c, t)}">${r ? `<small>${r} reserv.</small>` : ''}</label>`; }).join('')}</div></div>`).join('')}
  <button type="button" class="b o" data-nc>Adicionar cor</button>
  <details class="med" ${ed.aberto ? 'open' : ''}><summary>Mais detalhes</summary><div class="fs"><div class="duo"><label class="f">Referência<input id="eRef" maxlength="20" value="${esc(ed.ref)}"></label><label class="f">Para quem<select id="eGen">${op(['Feminino', 'Masculino', 'Unissex'], ed.gen)}</select></label></div><div class="duo"><label class="f">Destaque<select id="eTag">${['', 'Novidade', 'Mais vendida', 'Promoção'].map(x => `<option value="${x}" ${x === ed.tag ? 'selected' : ''}>${x || 'Nenhum'}</option>`).join('')}</select></label><label class="f">Preço antigo<input id="eDe" inputmode="decimal" placeholder="Para promoção" value="${v2(ed.de)}"></label></div><label class="f">Tecido e detalhes<input id="eInfo" maxlength="140" value="${esc(ed.info)}"></label><label class="f">Link de vídeo<input id="eVid" type="url" pattern="https://.*" placeholder="https://" value="${esc(ed.video)}"></label>
  <span class="f">Medidas de cada tamanho</span>${ed.tams.map(t => `<label class="mm"><b>${esc(t)}</b><input data-m="${esc(t)}" maxlength="80" placeholder="Busto 90, cintura 72" value="${esc(ed.medidas?.[t] || '')}"></label>`).join('')}
  <label class="ck"><input type="checkbox" id="eGr" ${ed.grade ? 'checked' : ''}> Vender só em grade fechada</label>${ed.grade ? `<p class="sm">Quantas peças de cada tamanho vão em uma grade.</p><div class="qts">${ed.tams.map(t => `<label>${esc(t)}<input inputmode="numeric" maxlength="3" data-g="${esc(t)}" value="${ed.grade[t] || 0}"></label>`).join('')}</div>` : ''}</div></details>
  <div class="ft">${ed.id ? '<button type="button" class="lk" data-del>Excluir peça</button>' : '<span></span>'}<button class="b">Salvar peça</button></div></form>`, 'n'); $('#dE').scrollTop = y;
}
function colhe() {
  const v = id => $(id).value.trim();
  Object.assign(ed, { nome: v('#eNome'), preco: num(v('#ePreco')), revenda: num(v('#eRev')), de: num(v('#eDe')), cat: v('#eCat'), info: v('#eInfo'), ref: v('#eRef'), gen: v('#eGen'), tag: $('#eTag').value, video: v('#eVid'), aberto: $('#dE details').open });
  ed.tams = [...new Set(v('#eTam').split(/[,;/]+/).map(s => s.trim().replace(/\|/g, '').slice(0, 8)).filter(Boolean))];
  $$('#dE [data-n]').forEach(e => ed.cores[e.dataset.n].nome = e.value.trim()); $$('#dE [data-h]').forEach(e => ed.cores[e.dataset.h].hex = e.value);
  ed.medidas = Object.fromEntries($$('#dE [data-m]').map(e => [e.dataset.m, e.value.trim()]).filter(x => x[1]));
  $$('#dE [data-q]').forEach(e => { const k = e.dataset.q, n = e.value.trim() === '' ? null : Math.max(0, parseInt(e.value.replace(/\D/g, '') || '0', 10)); if (n !== (ed.est[k]?.q ?? null)) est[k] = n; else delete est[k]; });
  if (ed.grade) $$('#dE [data-g]').forEach(e => ed.grade[e.dataset.g] = Math.floor(num(e.value))); ed.grade = $('#eGr').checked ? ed.grade || Object.fromEntries(ed.tams.map(t => [t, 1])) : null;
}
$('#dE').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f) { const i = +t.dataset.f, fs = [...t.files].slice(0, 8); colhe(); ocupa(t, async () => { aviso('Preparando fotos...'); try { for (const f of fs) ed.cores[i].fotos.push(await preparaFoto(f)); } finally { colhe(); desenhaEd(1); } }); }
  else if (t.dataset.h || ['eTam', 'eGr'].includes(t.id)) { colhe(); desenhaEd(1); }
});
$('#dE').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.type === 'submit' || 'x' in b.dataset) return; const d = b.dataset;
  if ('del' in d) { if (confirma(b, 'Toque de novo para excluir')) ocupa(b, async () => { await API.excluirPeca(ed.id); $('#dE').close(); painel(); }); return; }
  colhe(); if ('nc' in d) { const n = Math.max(0, ...ed.cores.map(c => +c.id.slice(1) || 0), ...Object.keys(ed.est).map(k => +k.split('|')[0].slice(1) || 0)) + 1; ed.cores.push({ id: 'c' + n, nome: '', hex: '#d94f70', fotos: [] }); } else if (d.rc) ed.cores.splice(+d.rc, 1); else if (d.rf) ed.cores[+d.rf].fotos.splice(+d.k, 1); desenhaEd(1);
});
$('#dE').addEventListener('submit', e => {
  e.preventDefault(); colhe();
  ocupa(e.submitter, async () => {
    if (!ed.preco) throw Error('Coloque o preço no atacado.'); if (!ed.tams.length) throw Error('Coloque pelo menos um tamanho.'); if (new Set(ed.cores.map(c => nz(c.nome))).size < ed.cores.length) throw Error('Tem duas cores com o mesmo nome.');
    if (ed.grade) { ed.grade = Object.fromEntries(ed.tams.map(t => [t, ed.grade[t] || 0])); if (!Object.values(ed.grade).some(Boolean)) throw Error('Escreva quantas peças vão na grade fechada.'); }
    const p = structuredClone(ed); delete p.aberto; await API.salvarPeca(p, est); $('#dE').close(); painel(); aviso('Peça salva na loja');
  });
});

/* ---------- Entrada e aviso de pedido novo ---------- */
function saiPainel() { API.sair(); $$('dialog[open]').forEach(d => d.close()); ultimoVisto = null; location.hash = 'loja'; }
$('#sair').onclick = saiPainel;
function telaLogin() { $('#painel').classList.add('fora'); $('#pan').innerHTML = `<form class="login fs" id="fEnt"><h1>Entrar no painel</h1><label class="f">E-mail<input id="uE" type="email" required autocomplete="username"></label><label class="f">Senha<input id="uS" type="password" required autocomplete="current-password"></label><button class="b full">Entrar</button><p class="sm">Esqueceu a senha? Fale com quem instalou o catálogo.</p><a class="lk" href="#loja">Voltar para a loja</a></form>`; $('#fEnt').onsubmit = e => { e.preventDefault(); e.stopPropagation(); ocupa(e.submitter, async () => { await API.entrar($('#uE').value.trim(), $('#uS').value); await mostraPainel(); }); }; }
async function mostraPainel() {
  if (!API.logado()) return telaLogin();
  try { await API.painel(); } catch (e) { if (e.status === 401) { API.sair(); telaLogin(); } else if (ONLINE && /loja ativa/.test(e.message)) { API.sair(); telaLogin(); } throw e; }
  if (ONLINE && db.loja.slug !== SLUG) { const s = db.loja.slug; API.sair(); telaLogin(); throw Error(`Esse login é da loja "${s}". Entre pelo link dela.`); }
  $('#painel').classList.remove('fora'); ultimoVisto = Math.max(0, ...db.pedidos.map(o => o.n)); pintaMarca(db.loja.cor); marca(); painel();
}
function toca() { try { const a = new AudioContext(), g = a.createGain(); g.connect(a.destination); g.gain.setValueAtTime(.12, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .7); [880, 1175].forEach((f, i) => { const o = a.createOscillator(); o.frequency.value = f; o.connect(g); o.start(a.currentTime + i * .15); o.stop(a.currentTime + .7); }); setTimeout(() => a.close(), 1200); } catch {} }
async function vigia() {
  if ($('#painel').hidden || ultimoVisto === null || !API.logado()) return;
  try {
    if (!ONLINE) return; const r = await API.pulso(); if (r.ultimo <= ultimoVisto) return;
    await chegou();
  } catch (e) { if (e.status === 401) { ultimoVisto = null; mostraPainel().catch(() => {}); } }
}
async function chegou() {
  const antes = ultimoVisto; await API.painel(); ultimoVisto = Math.max(0, ...db.pedidos.map(o => o.n)); const n = db.pedidos.filter(o => o.n > antes); if (!n.length) return;
  toca(); document.title = `(${n.length}) Pedido novo`; aviso(n.length === 1 ? `Pedido novo de ${n[0].cli}: ${pcs(n[0].q)}` : `${n.length} pedidos novos`);
  if (['inicio', 'pedidos'].includes(aba) && !$('dialog[open]') && document.activeElement?.tagName !== 'INPUT') { const t = document.title; painel(); document.title = t; }
}
setInterval(vigia, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) vigia(); });
// Demonstração: loja e painel abertos em duas abas do mesmo aparelho
if (!ONLINE) addEventListener('storage', e => { if (e.key === K && !$('#painel').hidden && ultimoVisto !== null) chegou(); });
