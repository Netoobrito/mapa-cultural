// Painel da gestão. O acesso é só demonstrativo: a senha fica visível no código.
const $ = id => document.getElementById(id);
let logado = false, editando = null;
const opcoes = (l, vazio) => `<option value="">${vazio}</option>` + l.map(x => `<option>${x}</option>`).join('');
$('marca').innerHTML = Arte.marca();
$('f-cat').innerHTML = opcoes(CATEGORIAS, 'Todas'); $('f-sit').innerHTML = opcoes(SITUACOES, 'Todas'); $('f-gen').innerHTML = opcoes(['Mulher', 'Homem', 'Não binário', 'Prefiro não informar', 'Outro'], 'Todos');

const salvar = fn => { const ok = Banco.mudar(fn); if (!ok) aviso(SEM_ESPACO); desenhar(); return ok; };
function grafico(id, chave, dados) {
  const c = {}; dados.forEach(r => { const k = r[chave] || 'Não informado'; c[k] = (c[k] || 0) + 1; });
  const l = Object.entries(c).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...l.map(x => x[1]));
  $(id).innerHTML = l.map(([k, n]) => `<div class="barra"><span>${esc(k)}</span><b>${n}</b><i style="width:${n / max * 100}%"></i></div>`).join('') || '<p class="leve">Sem cadastros.</p>';
}
function filtrados() {
  const q = semAcento($('f-q').value), [c, s, g] = ['f-cat', 'f-sit', 'f-gen'].map(i => $(i).value);
  return Banco.ler().cadastros.filter(r => semAcento([r.nome, r.artistico, r.id, r.localidade].join(' ')).includes(q) && (!c || r.categoria === c) && (!s || r.status === s) && (!g || r.genero === g));
}
function desenhar() {
  if (!logado) return;
  const d = Banco.ler().cadastros, pubs = Banco.publicacoes({ todas: true }), pend = d.filter(r => r.status === 'Pendente'), den = pubs.filter(p => p.denuncias && !p.oculto).length;
  $('numeros').innerHTML = [['Cadastros', d.length], ['Aprovados', d.filter(r => r.status === 'Aprovado').length], ['Em análise', pend.length], ['Publicações', pubs.length], ['Denúncias', den]].map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('');
  $('fila').innerHTML = pend.map(r => `<article><span class="rosto">${Rosto(r)}</span><div><b>${esc(nomePublico(r))}</b><small>${esc(r.categoria)}, ${esc(r.localidade)}</small><p>${esc(r.descricao)}</p></div><div class="botoes"><button class="bt" data-a="situacao" data-id="${esc(r.id)}" data-v="Aprovado">Aprovar</button><button class="bt vazado" data-a="situacao" data-id="${esc(r.id)}" data-v="Reprovado">Reprovar</button></div></article>`).join('') || '<p class="leve">Nenhum cadastro esperando análise.</p>';
  grafico('g-cat', 'categoria', d); grafico('g-loc', 'localidade', d); grafico('g-gen', 'genero', d);
  $('linhas').innerHTML = filtrados().map(r => { const id = esc(r.id); return `<tr><td><b>${esc(nomePublico(r))}</b><small>${esc(r.nome)}<br>${id}</small></td><td>${esc(r.categoria)}</td><td>${esc(r.localidade)}</td><td><select data-m="situacao" data-id="${id}" aria-label="Situação de ${esc(nomePublico(r))}">${SITUACOES.map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button class="mini" data-a="editar" data-id="${id}">Editar</button><button class="mini perigo" data-a="excluir" data-id="${id}">Excluir</button></td></tr>`; }).join('') || '<tr><td colspan="5">Nenhum cadastro encontrado.</td></tr>';
  $('pubs').innerHTML = [...pubs].sort((a, b) => (b.denuncias || 0) - (a.denuncias || 0)).map(p => { const r = d.find(x => x.id === p.autor); return `<article class="${p.oculto ? 'oculto' : ''}"><div><b>${esc(r ? nomePublico(r) : 'Artista removido')}</b>${p.denuncias ? `<em>${p.denuncias} ${p.denuncias === 1 ? 'denúncia' : 'denúncias'}</em>` : ''}<p>${esc(p.texto)}</p></div><button class="mini" data-a="ocultar" data-id="${esc(p.id)}">${p.oculto ? 'Mostrar' : 'Ocultar'}</button></article>`; }).join('') || '<p class="leve">Nenhuma publicação.</p>';
}
function painel(sim) { logado = sim; $('acesso').hidden = sim; $('painel').hidden = !sim; $('senha').value = ''; if (sim) desenhar(); scrollTo(0, 0); }
function baixar(nome, conteudo, tipo) { const u = URL.createObjectURL(new Blob([conteudo], { type: tipo })), a = document.createElement('a'); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
const mudarSituacao = (id, v) => salvar(b => { const r = b.cadastros.find(x => x.id === id); if (!r) return false; r.status = v; });

const acoes = {
  sair: () => painel(false), fechar: () => $('janela').close(),
  situacao(el) { if (mudarSituacao(el.dataset.id, el.dataset.v)) aviso(el.dataset.v === 'Aprovado' ? 'Aprovado. A página já está no ar.' : 'Cadastro reprovado.'); },
  async excluir(el) { if (await confirmar('Excluir este cadastro e as publicações dele?', 'Excluir')) { if (!Banco.excluirArtista(el.dataset.id)) aviso(SEM_ESPACO); desenhar(); } },
  ocultar(el) { salvar(b => { const p = b.social.publicacoes.find(x => x.id === el.dataset.id); if (!p) return false; p.oculto = !p.oculto; if (!p.oculto) p.denuncias = 0; }); },
  editar(el) {
    const r = Banco.ler().cadastros.find(x => x.id === el.dataset.id); if (!r) return; editando = r.id;
    $('janela').innerHTML = `<div class="topo-janela"><h2>Editar cadastro</h2><button class="mini" data-a="fechar">Fechar</button></div><form id="f-editar" class="campos">${camposCadastro()}<button class="bt largo">Salvar</button></form>`;
    for (const [k, v] of Object.entries(r)) { const c = $('f-editar').elements.namedItem(k); if (c && typeof v === 'string') c.value = v; }
    $('janela').showModal();
  },
  csv() {
    const ks = ['id', 'nome', 'artistico', 'email', 'telefone', 'nascimento', 'genero', 'categoria', 'localidade', 'zona', 'tipo', 'descricao', 'status'], cel = v => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
    baixar('cadastros.csv', '\ufeff' + [ks.join(';'), ...filtrados().map(r => ks.map(k => cel(r[k])).join(';'))].join('\n'), 'text/csv;charset=utf-8');
  },
  backup() { const b = Banco.ler(); baixar('mapa-cultural-backup.json', JSON.stringify({ cadastros: b.cadastros, publicacoes: b.social.publicacoes }, null, 2), 'application/json'); },
  importar: () => $('arquivo').click(), imprimir: () => print(),
  async recomecar() { if (await confirmar('Apagar tudo o que foi feito neste navegador e voltar aos exemplos iniciais?', 'Reiniciar')) { if (Banco.recomecar()) aviso('Demonstração reiniciada.'); desenhar(); } }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && (logado || el.dataset.a === 'fechar')) acoes[el.dataset.a]?.(el); });
document.addEventListener('input', e => { if (e.target.id?.startsWith('f-')) desenhar(); });
document.addEventListener('change', e => { if (e.target.dataset.m === 'situacao') mudarSituacao(e.target.dataset.id, e.target.value); });
$('f-acesso').onsubmit = e => { e.preventDefault(); if ($('usuario').value.trim() === 'admin' && $('senha').value === '12345') { $('erro').textContent = ''; painel(true); } else $('erro').textContent = 'Usuário ou senha incorretos.'; };
document.addEventListener('submit', e => {
  if (e.target.id !== 'f-editar') return; e.preventDefault(); if (!logado) return; const v = Object.fromEntries(new FormData(e.target));
  if (salvar(b => { const r = b.cadastros.find(x => x.id === editando); if (!r) return false; Object.assign(r, v); })) { $('janela').close(); aviso('Cadastro atualizado.'); }
});
$('arquivo').onchange = async e => {
  const arq = e.target.files[0]; if (!arq) return;
  try { const x = JSON.parse(await arq.text()); if (await confirmar('Substituir todos os cadastros e publicações pelo backup?', 'Substituir')) { aviso(Banco.restaurar(x) ? 'Backup restaurado.' : 'Este arquivo não é um backup válido ou não coube no navegador.'); desenhar(); } }
  catch { aviso('Este arquivo não é um backup válido.'); }
  e.target.value = '';
};
addEventListener('storage', desenhar);
