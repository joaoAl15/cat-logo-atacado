/* Funções pequenas usadas em todas as telas */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');
const pcs = n => n + (n === 1 ? ' peça' : ' peças'), nPed = n => n + (n === 1 ? ' pedido' : ' pedidos');
const cent = v => Math.round(v * 100) / 100;
const num = s => { s = String(s).replace(/[^\d,.]/g, ''); const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); return n > 0 ? cent(n) : 0; };
const v2 = n => n ? Number(n).toFixed(2).replace('.', ',') : '';
const nz = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#888888';
const fone = z => String(z).replace(/^55/, '').replace(/^(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
const zapOk = s => { let z = String(s).replace(/\D/g, ''); if (z.length === 10 || z.length === 11) z = '55' + z; return /^55\d{10,11}$/.test(z) ? z : ''; };
const limpo = s => String(s ?? '').replace(/[*_~`\n]/g, ' ').trim();
const negrito = s => esc(s).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
const op = (a, v) => a.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
const novoId = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const urlFoto = u => /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)[:/]|data:image\/|img\/)/.test(u || '') ? u : '';
const waLink = (zap, t) => `https://wa.me/${String(zap).replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

const TRACOS = {
  sacola: '<path d="M5 8h14l-1 12.500H6zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8"/>', busca: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  filtro: '<path d="M4 7h16M7 12h10M10 17h4"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', enviar: '<path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6"/>',
  casa: '<path d="m4 11 8-7 8 7v9h-5.500v-6h-5v6H4z"/>', lista: '<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9 8.500h6M9 12.500h6"/>', caminhao: '<path d="M3 6h11v11H3zM14 10h4l3 3.500V17h-7"/><circle cx="7.500" cy="18" r="1.800"/><circle cx="17" cy="18" r="1.800"/>',
  peca: '<path d="M9 4 4 6.500 5.500 11 8 10v10h8V10l2.500 1L20 6.500 15 4c-.5 3-5.500 3-6 0Z"/>', mais: '<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>',
  grafico: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>', gente: '<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6M18 14.500c2 .8 3 2.700 3 5.500"/>',
  loja: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6c0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0C7.500 13 3 13 3 10Z"/>', zap: '<path d="M4 20l1.200-4A8 8 0 1 1 8.200 19z"/><path d="M9 9.500c.3 2.800 2.700 5 5.500 5.200l1-1.700-2-1-1 .8c-.9-.4-1.400-1-1.800-1.800l.8-1-1-2z"/>',
  imprimir: '<path d="M7 8V3.500h10V8M7 17H4V8h16v9h-3M7 14h10v6.500H7z"/>', copiar: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', video: '<path d="M8 5v14l11-7z"/>', sair: '<path d="M14 4H5v16h9M10 12h11m0 0-4-4m4 4-4 4"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[n]}</svg>`;

let avisoT;
const aviso = m => { const t = $('#toast'); t.textContent = m; try { t.hidePopover(); } catch {} t.showPopover(); clearTimeout(avisoT); avisoT = setTimeout(() => { try { t.hidePopover(); } catch {} }, 3400); };
// Botão que grava: trava enquanto espera a resposta e mostra o erro se falhar.
async function ocupa(b, fn) {
  if (b?.dataset.ocupado) return;
  if (b) { b.dataset.ocupado = 1; b.setAttribute('aria-busy', 'true'); }
  try { return await fn(); } catch (e) { console.error(e); aviso(e.message || 'Algo deu errado. Tente de novo.'); }
  finally { if (b) { delete b.dataset.ocupado; b.removeAttribute('aria-busy'); } }
}
// Ação que apaga: pede um segundo toque no mesmo botão.
const segundo = new WeakSet();
const confirma = (b, m) => { if (segundo.has(b)) return true; segundo.add(b); const o = b.innerHTML; b.textContent = m; setTimeout(() => { segundo.delete(b); b.innerHTML = o; }, 3500); return false; };
async function copiar(t, m = 'Copiado') { try { await navigator.clipboard.writeText(t); aviso(m); } catch { prompt('Copie o texto:', t); } }
async function compartilhar(titulo, url) { if (navigator.share) { try { await navigator.share({ title: titulo, text: titulo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copiar(url, 'Link copiado'); }

function abrir(id, html, cls = '') { const d = $(id); d.className = cls; d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; return d; }
const topo = t => `<header class="dt"><h2>${t}</h2><button type="button" class="x" data-x aria-label="Fechar">${ic('x')}</button></header>`;

/* Cor da marca: a lojista escolhe qualquer cor e o contraste do texto é calculado */
const rgb = h => [1, 3, 5].map(i => parseInt(hex(h).slice(i, i + 2), 16));
const luz = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
function pintaMarca(h) {
  const c = rgb(h), s = document.documentElement.style; let t = c;
  while (1.05 / (luz(t) + .05) < 4.8) t = t.map(v => Math.floor(v * .94));
  s.setProperty('--m', hex(h)); s.setProperty('--on', 1.05 / (luz(c) + .05) >= 4.5 ? '#fff' : '#17131b'); s.setProperty('--mt', `rgb(${t})`);
}
const CORES = [['#C8144F', 'Framboesa'], ['#17131B', 'Preto'], ['#1B4DB8', 'Azul'], ['#136B45', 'Verde'], ['#E2703A', 'Laranja'], ['#F0B429', 'Amarelo'], ['#E58AA0', 'Rosa']];

/* Peça */
const figC = (c, alt = '') => urlFoto(c?.fotos?.[0]) ? `<img src="${esc(c.fotos[0])}" alt="${esc(alt)}" loading="lazy">` : `<span class="semfoto" style="color:${hex(c?.hex)}">${ic('peca')}</span>`;
const fig = (p, c = p.cores[0]) => figC(c, p.nome + ' ' + (c?.nome || ''));
const chaveEst = (c, t) => c.id + '|' + t;
const disp = (p, c, t) => { const e = p.est?.[chaveEst(c, t)]; return e ? Math.max(0, e.q - e.r) : Infinity; };
const temEstoque = p => p.cores.some(c => p.tams.some(t => disp(p, c, t) > 0));
const BAIXO = 3;
const situacao = p => { const l = p.cores.flatMap(c => p.tams.map(t => ({ c, t, d: disp(p, c, t) }))); return { fora: l.filter(x => x.d === 0), baixo: l.filter(x => x.d > 0 && x.d <= BAIXO), total: l.reduce((s, x) => s + (x.d === Infinity ? 0 : x.d), 0), livre: l.some(x => x.d === Infinity) }; };

/* Pedido */
const totalFinal = o => cent(o.total + (o.envio?.frete || 0));
const tamTx = (q, t) => /^\d+$/.test(t) ? `${q} do ${t}` : `${q} ${t}`;     // "2 do 38", para não confundir tamanho com quantidade
const porCor = g => { const m = new Map(); g.forEach(([id, n, t, q]) => m.set(id, [...(m.get(id) || [n]), tamTx(q, t)])); return [...m.values()].map(([n, ...l]) => `${n}: ${l.join(', ')}`); };
const textoPedido = (o, loja) => [
  `*PEDIDO ${o.n} | ${limpo(loja.nome)}*`, `Cliente: ${limpo(o.cli)}`, o.zap ? `WhatsApp: ${fone(o.zap)}` : null, `Cidade: ${limpo(o.cid)}`, o.vend ? `Atendimento: ${limpo(o.vend)}` : null, '',
  o.itens.map((i, k) => `*${k + 1}. ${limpo(i.nome)}*${i.ref ? '\nRef. ' + limpo(i.ref) : ''}\n${porCor(i.g).map(limpo).join('\n')}\n${pcs(i.q)} x ${brl(i.preco)} = ${brl(i.v)}`).join('\n\n'), '',
  o.desc ? `Subtotal: ${brl(o.sub)}\nDesconto por quantidade: -${brl(o.desc)}` : null,
  `*TOTAL: ${pcs(o.q)} | ${brl(o.total)}*`, `Envio: ${limpo(o.env)}`, `Pagamento: ${limpo(o.pag)}`, o.obs ? `Observação: ${limpo(o.obs)}` : null,
  o.envio?.frete ? `Frete: ${brl(o.envio.frete)}` : 'Frete a combinar'].filter(x => x !== null).join('\n');
