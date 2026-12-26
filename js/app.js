/* Telas: sem ?loja= abre a apresentação; com ?loja=nome abre direto a loja da cliente */
let tela = '';
async function rota() {
  const h = location.hash.slice(1), n = h === 'painel' ? 'painel' : ONLINE || h === 'loja' || PARAM.has('p') || PARAM.has('rep') || PARAM.has('v') && h !== 'apresentacao' ? 'loja' : 'apres';
  for (const x of ['apres', 'loja', 'painel']) $('#' + x).hidden = x !== n;
  if (n !== tela) { tela = n; $$('dialog[open]').forEach(d => d.close()); scrollTo(0, 0); }
  $('#falha').hidden = true;
  try { await (n === 'painel' ? mostraPainel() : n === 'loja' ? mostraLoja() : mostraApres()); }
  catch (e) { console.error(e); if (n === 'loja' && !db.loja) { $('#loja').hidden = true; $('#falha').hidden = false; $('#falhaT').textContent = e.message; } else aviso(e.message); }
}
document.addEventListener('click', e => { if (e.target.closest('dialog [data-x]')) e.target.closest('dialog').close(); });
$$('dialog').forEach(d => d.addEventListener('mousedown', e => { if (e.target === d) d.close(); }));
$$('[data-demo]').forEach(e => e.hidden = ONLINE);
$$('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));
$('#tenta').onclick = rota;
addEventListener('hashchange', rota);
let larg = innerWidth; addEventListener('resize', () => { if (innerWidth === larg) return; larg = innerWidth; if (tela === 'loja' && !$('#varal').hidden) varal('#varal'); if (tela === 'apres') varal('#varalA'); });
rota();
