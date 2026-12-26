/* Apresentação para o lojista: um pedido inteiro em quatro passos, usando a mesma lógica da loja */
const PASSOS = ['A cliente monta', 'Chega no WhatsApp', 'Aparece no painel', 'Estoque e vendas em dia'];
let ps = 0, ag = null, apId = null;
const apPeca = () => db.pecas.find(p => p.ativo && !p.grade && p.cores.length > 1 && p.tams.length < 5 && temEstoque(p)) || db.pecas[0];
const apQ = () => ag.flat().reduce((a, b) => a + b, 0);
const apTira = () => { const o = ped(apId); if (o) { demo.mexe(o.itens, estDe(o.st), 'solto'); db.pedidos = db.pedidos.filter(x => x !== o); if (db.proximo === o.n + 1) db.proximo = o.n; demo.grava(); } apId = null; };
const apZera = () => { apTira(); ps = 0; const p = apPeca(); ag = p.cores.slice(0, 2).map((_, i) => p.tams.map(() => i ? 0 : 1)); };
function apres() {
  const p = apPeca(), q = apQ(), falta = Math.max(0, 6 - q), o = apId && ped(apId), bt = (x, t, at = '') => `<button class="b" data-ap="${x}" ${at}>${t}</button>`, volta = '<button class="b o" data-ap="volta">Voltar</button>';
  $('#pas').innerHTML = PASSOS.map((x, i) => `<li class="${i < ps ? 'f' : ''}" ${i === ps ? 'aria-current="step"' : ''}>${x}</li>`).join('');
  const cena = (h, t, a, tela) => `<div class="fala"><h3>${h}</h3><p>${t}</p><div class="acoes">${a}</div></div><div class="tela">${tela}</div>`;
  $('#cena').innerHTML = [
    () => cena('Agora você é a cliente', 'Toque nos tamanhos ou em “+1 de cada”. Neste exemplo, o pedido mínimo é de 6 peças.', bt('vai', falta ? `Faltam ${pcs(falta)}` : 'Fechar o pedido', falta ? 'disabled' : ''),
      `<div class="cab"><span class="pic">${fig(p)}</span><div><h3>${esc(p.nome)}</h3><p class="pr">${brl(p.preco)} <small>por peça</small></p></div></div>${ag.map((l, i) => `<div class="cor"><div class="hd"><span class="cn"><i style="background:${hex(p.cores[i].hex)}"></i>${esc(p.cores[i].nome)}</span><button class="lk" data-ap="um" data-i="${i}">+1 de cada</button></div><div class="tms n4">${l.map((x, j) => `<div class="tm ${x ? 'on' : ''}"><button class="mais" data-ap="q" data-i="${i}" data-j="${j}" data-d="1" aria-label="Somar ${esc(p.cores[i].nome)} ${esc(p.tams[j])}, ${x} no pedido"><span>${esc(p.tams[j])}</span><b>${x}</b></button><button class="menos" data-ap="q" data-i="${i}" data-j="${j}" data-d="-1" ${x ? '' : 'disabled'} aria-label="Tirar ${esc(p.cores[i].nome)} ${esc(p.tams[j])}">−</button></div>`).join('')}</div></div>`).join('')}<div class="tot"><div class="g"><span>${pcs(q)}</span><span>${brl(p.preco * q)}</span></div></div>`),
    () => cena('Chega assim no seu WhatsApp', 'Número do pedido, cliente, peça, cor, tamanho e total. Sempre na mesma ordem, sem áudio e sem conta para fazer.', bt('vai', 'Ver no painel') + volta, `<div class="zap">${negrito(textoPedido(o, db.loja))}</div>`),
    () => cena('O pedido já está no painel', 'As peças já ficaram reservadas, então ninguém compra a mesma peça duas vezes. Quando a cliente pagar, é um toque.', bt('paga', 'Marcar como pago') + volta, `<div class="antes"><span>Vendido hoje</span><b>${brl(valor(pagos(dia0(0))))}</b></div>${cartao(o, 1)}`),
    () => cena('Vendeu, baixou do estoque', 'O valor entrou nas vendas de hoje, as peças saíram do estoque e a lista de separação está pronta.', '<a class="b" href="#painel">Abrir o painel completo</a><button class="b o" data-ap="zera">Fazer de novo</button>', `<div class="antes"><span>Vendido hoje</span><b>${brl(valor(pagos(dia0(0))))}</b></div><h4>Estoque de ${esc(p.nome)}</h4>${o.itens[0].g.map(([c, n, t, x]) => { const e = p.est[c + '|' + t]; return `<div class="ln"><span>${esc(n)}, ${esc(t)}</span><span>${e.q + x} <span aria-hidden="true">→</span><span class="so"> para </span> <b>${e.q}</b></span></div>`; }).join('')}<h4>Lista de separação</h4>${listaSep(o)}`)][ps]();
  $('#aZap').href = waLink(VENDEDOR.zap, `Oi! Vi a demonstração do catálogo de atacado e quero na minha loja${db.loja.nome !== 'Varal Atacado' ? ', ' + db.loja.nome : ''}.`);
}
$('#cena').addEventListener('change', e => { if (e.target.dataset.sp) marcaSep(e); });
$('#cena').addEventListener('click', e => {
  const b = e.target.closest('[data-ap]'); if (!b) return; const d = b.dataset;
  ocupa(b, async () => {
    let foco = 1; const p = apPeca();
    if (d.ap === 'um') { ag[d.i] = ag[d.i].map((x, j) => Math.min(x + 1, disp(p, p.cores[d.i], p.tams[j]))); foco = 0; }
    else if (d.ap === 'q') { ag[d.i][d.j] = Math.min(disp(p, p.cores[d.i], p.tams[d.j]), Math.max(0, ag[d.i][d.j] + +d.d)); foco = 0; }
    else if (d.ap === 'vai' && ps === 0) { const o = await demo.criarPedido(novoId(), { cli: 'Rosângela', cid: 'Palmas, TO', zap: '', env: 'Excursão Palmas Tur, box 12', pag: 'Pix', obs: '' }, ag.flatMap((l, i) => l.map((q, j) => [p.id, p.cores[i].id, p.tams[j], q]).filter(x => x[3])), true); ped(o.id).ex = true; demo.grava(); apId = o.id; ps = 1; }
    else if (d.ap === 'vai') ps = 2;
    else if (d.ap === 'paga') { await demo.salvarPedido(apId, { st: 'Pago' }); ps = 3; }
    else if (d.ap === 'volta') { if (ps === 1) apTira(); ps--; }
    else apZera();
    apres(); if (foco) $('#show').scrollIntoView(); else $(`#cena [data-ap="${d.ap}"][data-i="${d.i}"]` + (d.j ? `[data-j="${d.j}"][data-d="${d.d}"]` : ''))?.focus({ preventScroll: true });
  });
});
$('#aCor').innerHTML = CORES.map(([h, n]) => `<button type="button" data-k="${h}" aria-label="${n}" style="background:${h}"></button>`).join('');
const corAp = () => $$('#aCor button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === db.loja.cor));
$('#aCor').onclick = e => { const b = e.target.closest('button'); if (b) { db.loja.cor = b.dataset.k; demo.grava(); marca(); corAp(); } };
$('#aNome').oninput = e => { db.loja.nome = e.target.value.trim() || 'Varal Atacado'; demo.grava(); marca(); apres(); };
$('#aVer').onclick = () => $('#show').scrollIntoView();
$('#varalA').addEventListener('click', () => $('#show').scrollIntoView());
$('#vendedor').textContent = `${VENDEDOR.nome}, ${fone(VENDEDOR.zap)}`;
function mostraApres() { demo.carrega(); if (!ag || apId && !ped(apId)) { apId = null; apZera(); } $('#aNome').value = db.loja.nome === 'Varal Atacado' ? '' : db.loja.nome; marca(); corAp(); varal('#varalA'); apres(); document.title = 'Catálogo de atacado para lojas da 44 | ' + VENDEDOR.nome; }
