/* Dados fictícios da demonstração. Lojas de verdade não usam este arquivo. */
const LET = ['P', 'M', 'G', 'GG'], NF = ['36', '38', '40', '42', '44'], NM = ['38', '40', '42', '44', '46'];
const F = 'Feminino', MA = 'Masculino';
const MED = {
  P: 'Busto 86 a 90, cintura 68 a 72', M: 'Busto 92 a 96, cintura 74 a 78', G: 'Busto 98 a 104, cintura 80 a 86', GG: 'Busto 106 a 112, cintura 88 a 94',
  36: 'Cintura 68, quadril 94', 38: 'Cintura 72, quadril 98', 40: 'Cintura 76, quadril 102', 42: 'Cintura 80, quadril 106', 44: 'Cintura 84, quadril 110', 46: 'Cintura 88, quadril 114',
};
const P = (ref, gen, nome, cat, preco, revenda, tams, cores, info, tag = '', fora = []) => {
  const cs = cores.map(([n, h, f], i) => ({ id: 'c' + (i + 1), nome: n, hex: h, fotos: [`img/${f}.jpg`] })), est = {};
  cs.forEach((c, i) => tams.forEach((t, j) => est[c.id + '|' + t] = { q: fora.includes(c.nome + '|' + t) ? 0 : 8 + (ref * 7 + i * 13 + j * 5) % 27, r: 0 }));
  return { id: 'r' + ref, ref: String(ref), gen, nome, cat, preco, revenda, info, tag, tams, medidas: Object.fromEntries(tams.map(t => [t, MED[t]])), video: '', grade: null, cores: cs, est, ativo: true };
};
const catalogoExemplo = () => {
  const l = [
P(501,MA,'Camisa torcida Brasil','Camisas de time',39.9,89.9,LET,[['Amarela','#f7cf1d','bra-amarela'],['Verde','#12834a','bra-verde'],['Azul','#1c49b0','bra-azul']],'Dry fit leve, gola e punho em outra cor. Sem escudo.','Mais vendida'),
P(201,F,'Calça jeans skinny destroyed','Jeans',64.9,129.9,NF,[['Azul médio','#6d86a3','jf-destroyed']],'Jeans com elastano, cintura alta, barra desfiada.','Mais vendida',['Azul médio|36']),
P(301,F,'Vestido midi poá','Vestidos',69.9,149.9,LET,[['Branco','#f3f1ea','poa-branco'],['Preto','#1f1c22','poa-preto']],'Chiffon forrado, transpassado, faixa na cintura.','Novidade'),
P(601,MA,'Calça jeans reta','Jeans',74.9,149.9,NM,[['Azul','#3a5d8c','jm-azul'],['Escuro','#2c405a','jm-escuro'],['Preto','#242226','jm-preto']],'Jeans com elastano, corte reto, cinco bolsos.'),
P(202,F,'Short jeans destroyed','Shorts',44.9,94.9,NF,[['Azul claro','#a9c6da','short-destroyed']],'Jeans 100% algodão, cintura alta, barra dobrada.','Mais vendida'),
P(502,MA,'Camisa de time listrada','Camisas de time',36.9,79.9,LET,[['Vermelha e preta','#b3172a','time-vermelha'],['Preta e branca','#1d1d20','time-preta'],['Verde e branca','#17744a','time-verde']],'Poliéster leve, modelo torcedor. Sem escudo.','',['Verde e branca|GG']),
P(203,F,'Short sarja colorido','Shorts',39.9,84.9,NF,[['Vermelho','#e23030','sarja-vermelho'],['Rosa','#dc8a92','sarja-rosa'],['Amarelo','#ead22a','sarja-amarelo']],'Sarja com barra desfiada, cintura alta.'),
P(302,F,'Vestido curto linho','Vestidos',59.9,129.9,LET,[['Verde militar','#5f6e4e','vest-verde']],'Viscolinho, babado na manga, cinto de corda.'),
P(602,MA,'Camisa floral','Camisas',49.9,109.9,LET,[['Verde floral','#8d8428','floral']],'Viscose estampada, manga curta.','Novidade'),
P(204,F,'Calça jeans clochard','Jeans',69.9,144.9,NF,[['Azul claro','#8fabc6','jf-laco']],'Cintura alta com faixa do mesmo jeans.'),
P(603,MA,'Polo piquet','Camisetas e polos',44.9,94.9,LET,[['Marinho','#22295f','polo-marinho'],['Preta','#2b2b2f','polo-preta'],['Verde','#2c5a43','polo-verde'],['Vinho','#7a1f33','polo-vinho']],'Malha piquet, três botões.'),
P(303,F,'Saia midi poá','Saias',49.9,104.9,LET,[['Vermelha','#9c1f2e','saia-poa']],'Viscose com botões forrados e fenda.'),
P(604,MA,'Camiseta básica algodão','Camisetas e polos',21.9,49.9,LET,[['Preta','#26262a','cam-preta'],['Branca','#f4f4f2','cam-branca'],['Cinza','#9a9ca1','cam-cinza'],['Marinho','#1f2d52','cam-marinho'],['Vinho','#6e1a2c','cam-vinho']],'Malha 30.1, 100% algodão.','Mais vendida'),
P(205,F,'Pantalona tropical','Calças',54.9,114.9,LET,[['Folhagem','#b5493f','tropical']],'Viscose leve, elástico na cintura.','Novidade'),
P(304,F,'Baby look gola V','Blusas',22.9,49.9,LET,[['Rosa','#e79ab0','baby-rosa'],['Branca','#f4f4f2','baby-branca'],['Preta','#26262a','baby-preta'],['Verde','#2f6b48','baby-verde'],['Lilás','#a893cf','baby-lilas']],'Malha com elastano.'),
P(605,MA,'Bermuda cargo','Bermudas',52.9,109.9,NM,[['Cáqui','#a59a86','cargo']],'Sarja, bolsos laterais com aba.'),
P(305,F,'Vestido chemise','Vestidos',64.9,139.9,LET,[['Mostarda','#dba024','chemise']],'Viscolinho, abotoado, faixa na cintura.'),
P(606,MA,'Camisa manga curta estampada','Camisas',46.9,99.9,LET,[['Branca','#eceef3','estampada']],'Tricoline com microestampa.'),
P(206,F,'Pantalona jeans','Jeans',67.9,139.9,LET,[['Azul','#35517b','pantalona-jeans']],'Jeans leve, elástico e faixa na cintura.'),
P(207,F,'Short jeans com pérolas','Shorts',49.9,109.9,NF,[['Azul escuro','#34465e','short-perola']],'Aplicação de pérolas, barra desfiada.','',['Azul escuro|36','Azul escuro|44'])];
  const g = id => l.find(p => p.id === id);
  g('r604').grade = { P: 1, M: 2, G: 2, GG: 1 };
  g('r604').nome = 'Camiseta básica, grade fechada';
  Object.assign(g('r203'), { tag: 'Promoção', de: 47.9 }); Object.assign(g('r606'), { tag: 'Promoção', de: 54.9 });
  g('r301').est['c2|G'].q = 2; g('r603').est['c4|GG'].q = 1; g('r205').est['c1|P'].q = 3;
  return l;
};
// Peças recortadas que ficam no varal da capa: [peça, imagem, altura do pregador em relação à largura]
const VARAL = [['r304', 'v-baby', .109], ['r202', 'v-short', .124], ['r502', 'v-time', .114], ['r604', 'v-branca', .114], ['r601', 'v-jeans', .141], ['r501', 'v-brasil', .114]];

// Pedidos com data sempre calculada a partir de hoje
const pedidosExemplo = pecas => {
  const H = 36e5, D = 24 * H, ag = Date.now();
  const o = (n, cli, cid, st, atras, env, pag, it, pago, vend = '', envio = {}) => {
    const itens = it.map(([id, g]) => { const p = pecas.find(x => x.id === id), gs = g.map(([i, t, q]) => [p.cores[i].id, p.cores[i].nome, t, q]), q = gs.reduce((s, x) => s + x[3], 0); return { peca: id, nome: p.nome, ref: p.ref, preco: p.preco, q, v: cent(p.preco * q), g: gs }; });
    const sub = cent(itens.reduce((s, x) => s + x.v, 0));
    return { id: 'e' + n, ex: true, n, cli, cid, zap: '', env, pag, obs: '', vend, st, itens, q: itens.reduce((s, x) => s + x.q, 0), sub, desc: 0, total: sub, envio, sep: [], motivo: '', data: ag - atras, pagoEm: pago == null ? 0 : ag - pago };
  };
  return [
    o(1007, 'Rosângela', 'Palmas, TO', 'Novo', .4 * H, 'Excursão Palmas Tur, box 12', 'Pix', [['r201', [[0, '38', 2], [0, '40', 2], [0, '42', 2]]], ['r203', [[0, '38', 1], [0, '40', 1], [1, '38', 1], [1, '40', 1]]], ['r304', [[0, 'P', 2], [0, 'M', 2], [0, 'G', 1]]]], null, 'Bruna'),
    o(1006, 'Wesley', 'Imperatriz, MA', 'Confirmado', 2 * H, 'Transportadora', 'Pix', [['r501', [[0, 'P', 3], [0, 'M', 5], [0, 'G', 5], [0, 'GG', 2]]], ['r601', [[2, '40', 1], [2, '42', 2], [2, '44', 1]]]], null, '', { frete: 48 }),
    o(1005, 'Patrícia', 'Barreiras, BA', 'Pago', D, 'Transportadora', 'Pix', [['r301', [[0, 'P', 2], [0, 'M', 2], [0, 'G', 1], [1, 'P', 1], [1, 'M', 2], [1, 'G', 1]]]], 0, 'Bruna', { frete: 35 }),
    o(1004, 'Rogério', 'Gurupi, TO', 'Separando', 1.4 * D, 'Excursão Palmas Tur, box 12', 'Cartão', [['r603', [[0, 'M', 2], [0, 'G', 2], [0, 'GG', 1], [1, 'M', 2], [1, 'G', 2], [1, 'GG', 1]]], ['r605', [[0, '40', 1], [0, '42', 2], [0, '44', 1]]]], D, 'Carla'),
    o(1003, 'Célia', 'Porto Nacional, TO', 'Pago', 1.6 * D, 'Excursão Palmas Tur, box 12', 'Pix', [['r302', [[0, 'P', 2], [0, 'M', 3], [0, 'G', 2]]]], D, 'Carla'),
    o(1002, 'Neide', 'Marabá, PA', 'Enviado', 3.2 * D, 'Excursão Norte Sul, box 4', 'Dinheiro', [['r604', [[0, 'P', 2], [0, 'M', 4], [0, 'G', 4], [0, 'GG', 2], [1, 'P', 2], [1, 'M', 4], [1, 'G', 4], [1, 'GG', 2]]], ['r202', [[0, '38', 2], [0, '40', 2], [0, '42', 2]]]], 3 * D, 'Bruna', { frete: 25 }),
    o(1001, 'Patrícia', 'Barreiras, BA', 'Enviado', 5.3 * D, 'Transportadora', 'Pix', [['r303', [[0, 'P', 2], [0, 'M', 2], [0, 'G', 2]]], ['r501', [[2, 'M', 2], [2, 'G', 2]]]], 5 * D, '', { frete: 35, rastreio: 'BR000EXEMPLO' })];
};
const baseExemplo = () => {
  const pecas = catalogoExemplo(), pedidos = pedidosExemplo(pecas);
  pedidos.filter(o => ['Novo', 'Confirmado'].includes(o.st)).forEach(o => o.itens.forEach(i => i.g.forEach(([c, , t, q]) => pecas.find(p => p.id === i.peca).est[c + '|' + t].r += q)));
  return {
    v: 4, proximo: 1008, pecas, pedidos,
    loja: {
      nome: 'Varal Atacado', slug: '', zap: '5563992153978', cidade: 'Goiânia, GO', frase: 'Moda no atacado, direto da fábrica', minP: 6, minV: 0, cor: '#C8144F', logo: '', banner: '', reservaH: 24,
      descontos: [{ min: 30, pct: 5 }, { min: 60, pct: 10 }], pix: '', pixNome: '', vendedoras: [{ id: 'bruna', nome: 'Bruna', zap: '' }, { id: 'carla', nome: 'Carla', zap: '' }],
      respostas: [{ t: 'Horário da loja', m: 'Oi, {cliente}! Atendemos de segunda a sexta, das 8h às 17h, e sábado até as 13h.' }, { t: 'Lembrar do pagamento', m: 'Oi, {cliente}! Seu pedido {pedido}, de {total}, está reservado. Consegue fazer o pagamento hoje? {pix}' }],
    },
  };
};
