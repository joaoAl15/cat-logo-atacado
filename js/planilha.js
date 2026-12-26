/* Planilha de vendas em Excel (.xlsx), montada no próprio aparelho, sem biblioteca de fora.
   Três abas: Resumo, Pedidos (uma linha por pedido) e Peças vendidas (uma linha por cor e tamanho). */

// Junta os arquivos em um .zip sem compressão, que é o formato por dentro do .xlsx
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipar(arqs) {
  const enc = new TextEncoder(), corpo = [], indice = []; let pos = 0, tamInd = 0;
  const cab = campos => { const b = new Uint8Array(campos.reduce((s, [, t]) => s + t, 0)), d = new DataView(b.buffer); let i = 0; campos.forEach(([v, t]) => { t === 2 ? d.setUint16(i, v, true) : d.setUint32(i, v, true); i += t; }); return b; };
  arqs.forEach(([nome, texto]) => {
    const n = enc.encode(nome), b = enc.encode(texto), meio = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc32(b), 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
    const l = cab([[0x04034b50, 4], ...meio]), c = cab([[0x02014b50, 4], [20, 2], ...meio, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]]);
    corpo.push(l, n, b); indice.push(c, n); pos += l.length + n.length + b.length; tamInd += c.length + n.length;
  });
  return new Blob([...corpo, ...indice, cab([[0x06054b50, 4], [0, 2], [0, 2], [arqs.length, 2], [arqs.length, 2], [tamInd, 4], [pos, 4], [0, 2]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

const exc = s => String(s ?? '').replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd]/g, '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
const letra = i => String.fromCharCode(65 + i);   // até 26 colunas
const diaExcel = ms => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 25569; };

// Estilos: a posição na lista é o número usado em cada célula
const E = { txt: 12, titulo: 1, cab: 2, cabN: 3, din: 4, int: 5, data: 6, tot: 7, totD: 8, totI: 9, sub: 10, centro: 11 };
function estilos(cor) {
  const m = hex(cor).slice(1).toUpperCase(), [r, g, b] = [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16)), on = r * .299 + g * .587 + b * .114 > 160 ? '222222' : 'FFFFFF';
  const x = (f, fi, bo, nf, h = '') => `<xf numFmtId="${nf}" fontId="${f}" fillId="${fi}" borderId="${bo}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${h && ` horizontal="${h}"`}/></xf>`;
  const xf = [x(0, 0, 0, 0), x(1, 0, 0, 0), x(2, 2, 1, 0), x(2, 2, 1, 0, 'right'), x(0, 0, 1, 164), x(0, 0, 1, 1), x(0, 0, 1, 14, 'center'), x(3, 3, 1, 0), x(3, 3, 1, 164), x(3, 3, 1, 1), x(4, 0, 0, 0), x(0, 0, 1, 0, 'center'), x(0, 0, 1, 0)];
  const lado = ['left', 'right', 'top', 'bottom'].map(l => `<${l} style="thin"><color rgb="FFD9D9D9"/></${l}>`).join('');
  return `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF${on}"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${m}"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${lado}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xf.length}">${xf.join('')}</cellXfs></styleSheet>`;
}

// abas: [{ nome, linhas: [[ [valor, estilo, formula?] | null ]], larg: [], filtro?: linhas de dados }]
function xlsx(abas, cor) {
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', txt = new Map(); let usos = 0;
  const idT = v => { v = String(v ?? ''); usos++; if (!txt.has(v)) txt.set(v, txt.size); return txt.get(v); };
  const cel = (c, r, i) => { if (!c) return ''; const [v, s, f] = c, a = `r="${letra(i)}${r + 1}" s="${s}"`; return typeof v === 'number' ? `<c ${a}>${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>` : v ? `<c ${a} t="s"><v>${idT(v)}</v></c>` : `<c ${a}/>`; };
  const folhas = abas.map((a, k) => `${X}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0"${k ? '' : ' tabSelected="1"'} workbookViewId="0">${a.filtro == null ? '' : '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/><cols>${a.larg.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${a.linhas.map((l, r) => `<row r="${r + 1}" ht="${l[0]?.[1] === E.titulo ? 26 : 18}" customHeight="1">${l.map((c, i) => cel(c, r, i)).join('')}</row>`).join('')}</sheetData>${a.filtro ? `<autoFilter ref="A1:${letra(a.larg.length - 1)}${a.filtro + 1}"/>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${a.filtro == null ? 'portrait' : 'landscape'}" fitToWidth="1" fitToHeight="0"/></worksheet>`);
  return zipar([
    ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${abas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook ${NS} xmlns:r="${R}"><sheets>${abas.map((a, i) => `<sheet name="${exc(a.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${abas.length + 1}" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId${abas.length + 2}" Type="${R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
    ['xl/styles.xml', X + estilos(cor)],
    ['xl/sharedStrings.xml', `${X}<sst ${NS} count="${usos}" uniqueCount="${txt.size}">${[...txt.keys()].map(t => `<si><t xml:space="preserve">${exc(t)}</t></si>`).join('')}</sst>`],
    ...folhas.map((f, i) => [`xl/worksheets/sheet${i + 1}.xml`, f]),
  ]);
}

// Tabela com cabeçalho, filtro e linha de total. cols: [título, estilo, valor(item), soma?]
function tabela(nome, cols, itens) {
  const val = itens.map(o => cols.map(c => c[2](o))), n = itens.length, num = s => s === E.din || s === E.int;
  const soma = i => cent(val.reduce((s, l) => s + l[i], 0)), tam = (v, s) => s === E.din ? brl(v).length : s === E.data ? 10 : String(v ?? '').length;
  const linhas = [cols.map(([t, s]) => [t, num(s) ? E.cabN : E.cab]), ...val.map(l => l.map((v, i) => [v, cols[i][1]]))];
  if (n) linhas.push(cols.map(([, s, , somar], i) => somar ? [soma(i), s === E.din ? E.totD : E.totI, `SUM(${letra(i)}2:${letra(i)}${n + 1})`] : [i ? '' : 'Total', E.tot]));
  // +5 no título para caber a setinha do filtro
  return { nome, linhas, filtro: n, larg: cols.map(([t, s, , somar], i) => Math.min(44, Math.max(t.length + 5, 9, (somar ? tam(soma(i), s) : 0) + 3, ...val.map(l => tam(l[i], s) + 3)))) };
}

function planilhaVendas(pedidos, loja, periodo, etapa) {
  const l = [...pedidos].sort((a, b) => a.pagoEm - b.pagoEm || a.n - b.n), s = f => cent(l.reduce((t, o) => t + f(o), 0));
  const total = s(o => o.total), junta = soma => { const m = new Map(); soma((k, q, v) => { const x = m.get(k) || { k, q: 0, v: 0 }; x.q += q; x.v = cent(x.v + v); m.set(k, x); }); return [...m.values()]; };
  const vend = junta(soma1 => l.forEach(o => soma1(o.vend || 'Sem vendedora', 1, o.total))).sort((a, b) => b.v - a.v);
  const pecas = junta(soma1 => l.forEach(o => o.itens.forEach(i => soma1(i.nome, i.q, i.v)))).sort((a, b) => b.q - a.q);
  const bloco = (t, c2, lista) => [[], [[t, E.cab], [c2, E.cabN], ['Valor', E.cabN]], ...lista.map(x => [[x.k, E.txt], [x.q, E.int], [x.v, E.din]])];
  const resumo = [
    [[`Vendas ${loja.nome}`, E.titulo]], [[`Período: ${periodo}. Gerado em ${new Date().toLocaleDateString('pt-BR')}. Só pedidos pagos.`, E.sub]], [],
    [['Resumo', E.cab], ['', E.cab]], [['Total vendido (sem frete)', E.tot], [total, E.totD]], [['Pedidos pagos', E.txt], [l.length, E.int]], [['Peças vendidas', E.txt], [s(o => o.q), E.int]],
    [['Valor médio por pedido', E.txt], [l.length ? cent(total / l.length) : 0, E.din]], [['Descontos dados', E.txt], [s(o => o.desc || 0), E.din]], [['Frete', E.txt], [s(o => o.envio?.frete || 0), E.din]],
    ...(l.length ? [...bloco('Por vendedora', 'Pedidos', vend), ...bloco('Peças vendidas (sem desconto)', 'Peças', pecas)] : [])];
  const larg = Math.min(48, Math.max(32, ...pecas.map(x => x.k.length + 3)));
  const dia = o => diaExcel(o.pagoEm);
  return xlsx([{ nome: 'Resumo', linhas: resumo, larg: [larg, 18, 18] },
    tabela('Pedidos', [['Pedido', E.centro, o => o.n], ['Pago em', E.data, dia], ['Cliente', E.txt, o => o.cli], ['Cidade', E.txt, o => o.cid], ['WhatsApp', E.txt, o => o.zap ? fone(o.zap) : ''], ['Vendedora', E.txt, o => o.vend], ['Etapa', E.txt, o => etapa(o)], ['Envio', E.txt, o => o.env], ['Peças', E.int, o => o.q, 1], ['Subtotal', E.din, o => o.sub, 1], ['Desconto', E.din, o => o.desc || 0, 1], ['Total', E.din, o => o.total, 1], ['Frete', E.din, o => o.envio?.frete || 0, 1]], l),
    tabela('Peças vendidas', [['Pedido', E.centro, x => x.o.n], ['Pago em', E.data, x => dia(x.o)], ['Cliente', E.txt, x => x.o.cli], ['Referência', E.txt, x => x.i.ref], ['Peça', E.txt, x => x.i.nome], ['Cor', E.txt, x => x.g[1]], ['Tamanho', E.centro, x => String(x.g[2])], ['Quantidade', E.int, x => x.g[3], 1], ['Preço', E.din, x => x.i.preco], ['Valor', E.din, x => cent(x.i.preco * x.g[3]), 1]], l.flatMap(o => o.itens.flatMap(i => i.g.map(g => ({ o, i, g })))))], loja.cor);
}
