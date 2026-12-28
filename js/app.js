// Site público: início, mural, artistas, agenda, página do artista, cadastro e consulta.
const $ = id => document.getElementById(id), tela = $('tela');
let filtro = { cat: '', q: '' }, aba = 'todas', abertos = new Set(), fotoNova = null, depoisDeEntrar = null;

const I = {
  casa: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', mural: '<path d="M4 4h16v12H10l-6 5z"/>', gente: '<circle cx="9" cy="8" r="4"/><path d="M2 21q0-8 7-8t7 8M16 4q4 1 4 4t-4 4M18 14q4 1 4 7"/>',
  agenda: '<path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5"/>', eu: '<circle cx="12" cy="8" r="4.500"/><path d="M3 21q1-7 9-7t9 7"/>', coracao: '<path d="M12 21Q2 14 2 8.500 2 4 6.500 4 10 4 12 7.500 14 4 17.500 4 22 4 22 8.500 22 14 12 21z"/>',
  fala: '<path d="M3 4h18v13h-9l-5 4v-4H3z"/>', enviar: '<path d="M14 4l7 7-7 7M21 11H9q-6 0-6 8"/>', foto: '<path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/>', lugar: '<path d="M12 22q-8-8-8-13a8 8 0 0116 0q0 5-8 13z"/><circle cx="12" cy="9" r="2.500"/>', bandeira: '<path d="M5 22V3h13l-3 5 3 5H5"/>', busca: '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>'
};
const icone = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const eu = (b = Banco.ler()) => b.cadastros.find(r => r.id === b.social.eu);
const artistas = () => Banco.ler().cadastros.filter(r => r.status === 'Aprovado');
const link = r => '#/artista/' + encodeURIComponent(r.id);
const quando = iso => { const h = (Date.now() - new Date(iso)) / 36e5; return h < 1 / 30 ? 'agora' : h < 1 ? `há ${Math.floor(h * 60)} min` : h < 24 ? `há ${Math.floor(h)} h` : h < 48 ? 'ontem' : h < 24 * 14 ? `há ${Math.floor(h / 24)} dias` : new Date(iso).toLocaleDateString('pt-BR'); };
const dia = s => new Date(s + 'T12:00');
const mes = d => d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const rosto = (r, c = '') => `<span class="rosto ${c}">${Rosto(r)}</span>`;

/* Peças */
function publicacao(p, b = Banco.ler()) {
  const r = b.cadastros.find(x => x.id === p.autor); if (!r) return '';
  const curti = !!b.social.curti[p.id], n = (p.curtidas || 0) + (curti ? 1 : 0), id = esc(p.id), aberto = abertos.has(p.id), d = p.evento && dia(p.evento.data);
  const midia = fotoValida(p.foto) ? `<img src="${p.foto}" alt="Foto publicada por ${esc(nomePublico(r))}">` : p.arte ? Arte.cena(p.arte, p.cor) : '';
  return `<article class="pub ${midia ? '' : 'so-texto'}" id="pub-${id}">
    <header>${`<a href="${link(r)}" tabindex="-1" aria-hidden="true">${rosto(r)}</a>`}<div><a class="autor" href="${link(r)}">${esc(nomePublico(r))}</a><small>${esc(r.categoria)}, ${quando(p.criado)}</small></div>
    ${b.social.eu === p.autor ? `<button class="mini" data-a="apagar" data-id="${id}">Apagar</button>` : `<button class="mini" data-a="denunciar" data-id="${id}" aria-label="Denunciar publicação" title="Denunciar">${icone('bandeira')}</button>`}</header>
    ${midia ? `<div class="midia">${midia}</div>` : ''}
    ${p.evento ? `<div class="faixa-evento"><b>${d.getDate()} ${mes(d)}</b><span>${esc(p.evento.hora)}<br>${esc(p.evento.local)}</span></div>` : ''}
    <p class="texto">${esc(p.texto)}</p>
    <div class="acoes"><button data-a="curtir" data-id="${id}" class="${curti ? 'on' : ''}" aria-pressed="${curti}" aria-label="Curtir, ${n}">${icone('coracao')}${n}</button>
    <button data-a="comentarios" data-id="${id}" aria-expanded="${aberto}" aria-label="Comentários, ${p.comentarios.length}">${icone('fala')}${p.comentarios.length}</button>
    <button data-a="compartilhar" data-id="${esc(r.id)}">${icone('enviar')}Compartilhar</button></div>
    ${aberto ? `<div class="coments">${p.comentarios.map(c => { const q = b.cadastros.find(x => x.id === c.autor); return q ? `<div>${rosto(q, 'p')}<p><a class="autor" href="${link(q)}">${esc(nomePublico(q))}</a> ${esc(c.texto)}<small>${quando(c.criado)}</small></p></div>` : ''; }).join('') || '<p class="leve">Ninguém comentou ainda. Comece a conversa.</p>'}
    <form data-f="comentar" data-id="${id}"><input name="texto" maxlength="300" required autocomplete="off" aria-label="Escreva um comentário" placeholder="Escreva um comentário"><button>Enviar</button></form></div>` : ''}
  </article>`;
}
const cartao = r => `<a class="cartao" href="${link(r)}"><div class="retrato">${Rosto(r)}</div><h3>${esc(nomePublico(r))}</h3><p>${esc(r.categoria)}<br>${esc(r.localidade)}</p></a>`;
const cartaoEvento = (p, b) => { const r = b.cadastros.find(x => x.id === p.autor), d = dia(p.evento.data); return `<article class="evento"><div class="data"><b>${d.getDate()}</b>${mes(d)}</div><div class="quadro">${fotoValida(p.foto) ? `<img src="${p.foto}" alt="">` : Arte.cena(p.arte || Arte.DA_CATEGORIA[r.categoria], p.cor, { festa: false })}</div><div><small>${d.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${esc(p.evento.hora)}</small><p>${esc(p.texto)}</p><small class="onde">${icone('lugar')}${esc(p.evento.local)}</small><a class="autor" href="${link(r)}">${esc(nomePublico(r))}</a></div></article>`; };
const eventos = () => Banco.publicacoes().filter(p => p.evento && p.evento.data >= diaLocal(new Date())).sort((a, b) => (a.evento.data + a.evento.hora).localeCompare(b.evento.data + b.evento.hora));
const nota = '<p class="nota">Artistas, publicações e eventos de exemplo são fictícios.</p>';

/* Telas */
const telas = {
  inicio() {
    const b = Banco.ler(), pubs = Banco.publicacoes(), gente = artistas();
    return `<section class="abre"><div class="miolo"><h1>Nossa cultura,<br>nossa identidade.</h1><div><p>O lugar dos artistas de Afogados da Ingazeira. Conheça quem faz, acompanhe o que acontece e mostre a sua arte.</p><p class="botoes"><a class="bt escuro" href="#/cadastro">Quero ter minha página</a><a class="bt vazado" href="#/mural">Ver o mural</a></p></div></div>
      <div class="palco"><p class="miolo dica">Toque nos personagens da feira.</p>${Arte.feira()}<div id="balao" role="status"></div></div></section>
    <section class="faixa"><div class="miolo"><div class="titulo"><h2>Acontecendo no mural</h2><a href="#/mural">Ver tudo</a></div><div class="tres">${pubs.slice(0, 3).map(p => publicacao(p, b)).join('')}</div></div></section>
    <section class="faixa verde"><div class="miolo"><div class="titulo"><h2>Quem faz a cultura daqui</h2><a href="#/artistas">Ver todos</a></div><div class="rolo">${gente.slice(0, 8).map(cartao).join('')}</div></div></section>
    <section class="faixa"><div class="miolo"><h2>Escolha por onde começar</h2><div class="cats">${CATEGORIAS.slice(0, 10).map((c, i) => { const n = gente.filter(r => r.categoria === c).length; return `<button data-a="categoria" data-cat="${c}">${Arte.cena(Arte.DA_CATEGORIA[c], ['amarelo', 'azul', 'vermelho', 'verde', 'branco'][(i + Math.floor(i / 5) * 2) % 5], { festa: false })}<b>${c}</b><small>${plural(n, 'artista', 'artistas')}</small></button>`; }).join('')}</div></div></section>
    <section class="faixa sol-bg"><div class="miolo"><div class="titulo"><h2>Na agenda</h2><a href="#/agenda">Ver agenda</a></div><div class="eventos">${eventos().slice(0, 3).map(p => cartaoEvento(p, b)).join('') || '<p>Nenhum evento marcado.</p>'}</div>${nota}</div></section>
    <section class="faixa convite"><div class="miolo"><div><h2>Sua arte também tem lugar aqui</h2><p>Faça o cadastro, receba o protocolo e acompanhe a análise da Secretaria. Com a aprovação, sua página entra no ar e você já pode publicar.</p><p class="botoes"><a class="bt sol" href="#/cadastro">Fazer meu cadastro</a><a class="bt vazado claro" href="#/consultar">Consultar protocolo</a></p></div>${Arte.figura('sanfona')}</div></section>`;
  },
  mural() {
    const b = Banco.ler(), e = eu(b); let ps = Banco.publicacoes();
    if (aba === 'sigo') ps = ps.filter(p => b.social.sigo[p.autor]);
    if (filtro.cat) ps = ps.filter(p => b.cadastros.find(r => r.id === p.autor)?.categoria === filtro.cat);
    return `<div class="miolo pagina"><h1>Mural</h1><div class="colunas"><div>${compositor(e)}
      <div class="abas" role="group" aria-label="Filtrar mural"><button data-a="aba" data-v="todas" aria-pressed="${aba === 'todas'}">Tudo</button><button data-a="aba" data-v="sigo" aria-pressed="${aba === 'sigo'}">Quem eu sigo</button><select id="cat-mural" aria-label="Categoria">${opcoesCat()}</select></div>
      <div class="mural">${ps.map(p => publicacao(p, b)).join('') || `<div class="vazio">${Arte.figura('mandacaru')}<p>${aba === 'sigo' ? 'Siga artistas para montar o seu mural.' : 'Nada publicado nesta categoria ainda.'}</p><a class="bt" href="#/artistas">Conhecer artistas</a></div>`}</div></div>
      <aside><h2>Conheça também</h2>${artistas().filter(r => r.id !== b.social.eu).sort((x, y) => !!b.social.sigo[x.id] - !!b.social.sigo[y.id]).slice(0, 5).map(r => `<div class="sugestao"><a href="${link(r)}">${rosto(r)}<span><b>${esc(nomePublico(r))}</b><small>${esc(r.categoria)}</small></span></a>${botaoSeguir(r, b)}</div>`).join('')}${nota}</aside></div></div>`;
  },
  artistas() {
    return `<div class="miolo pagina"><h1>Artistas</h1><div class="busca"><label>${icone('busca')}<input id="q" type="search" value="${esc(filtro.q)}" placeholder="Nome, arte ou localidade" aria-label="Buscar artistas"></label></div>
      <div class="fichas" role="group" aria-label="Categorias">${['', ...CATEGORIAS].map(c => `<button data-a="ficha" data-cat="${c}" aria-pressed="${filtro.cat === c}">${c || 'Todas'}</button>`).join('')}</div><div id="lista">${listaArtistas()}</div>${nota}</div>`;
  },
  agenda() {
    const b = Banco.ler(), ev = eventos();
    return `<div class="miolo pagina"><h1>Agenda</h1><p class="guia">Apresentações, oficinas e encontros publicados pelos artistas.</p><div class="eventos grande">${ev.map(p => cartaoEvento(p, b)).join('') || '<p>Nenhum evento marcado por enquanto.</p>'}</div>${nota}</div>`;
  },
  artista(id) {
    const b = Banco.ler(), r = b.cadastros.find(x => x.id === id), meu = r && b.social.eu === r.id;
    if (!r || (r.status !== 'Aprovado' && !meu)) return `<div class="miolo pagina vazio">${Arte.figura('mandacaru')}<h1>Página não encontrada</h1><p>Este artista não está no mapa ou o cadastro ainda está em análise.</p><a class="bt" href="#/artistas">Ver artistas</a></div>`;
    const ps = Banco.publicacoes({ todas: true }).filter(p => p.autor === r.id && !p.oculto), segue = !!b.social.sigo[r.id], cor = r.retrato?.fundo || Object.keys(Arte.FUNDOS)[CATEGORIAS.indexOf(r.categoria) % 4];
    const espera = { Pendente: ['Seu cadastro está em análise.', 'Só você vê esta página por enquanto. Quando a Secretaria aprovar, ela entra no ar e você poderá publicar.'], Reprovado: ['Seu cadastro não foi aprovado.', 'Procure a Secretaria para saber o que corrigir.'] }[r.status];
    return `<div class="capa" style="background:${Arte.FUNDOS[cor]}">${Arte.raios()}<div class="miolo">${[0, 1, 2].map(() => Arte.figura(Arte.DA_CATEGORIA[r.categoria])).join('')}</div></div>
    <div class="miolo perfil"><div class="cabeca">${rosto(r, 'g')}<div class="quem"><h1>${esc(nomePublico(r))}</h1><p>${esc(r.categoria)}, ${esc(r.localidade)}</p></div><div class="botoes">${meu ? '<button class="bt" data-a="editar">Editar página</button>' : botaoSeguir(r, b, 'bt')}<button class="bt vazado" data-a="compartilhar" data-id="${esc(r.id)}">Compartilhar</button></div></div>
    ${espera ? `<div class="espera"><b>${espera[0]}</b> ${espera[1]}<br>Protocolo: <b>${esc(r.id)}</b></div>` : ''}
    <div class="colunas perfil-col"><aside><h2>Sobre</h2><p>${esc(r.descricao) || 'Sem apresentação ainda.'}</p><dl><div><dt>Publicações</dt><dd>${ps.length}</dd></div><div><dt>Seguidores</dt><dd>${(r.seguidores || 0) + (segue ? 1 : 0)}</dd></div><div><dt>Atuação</dt><dd>${esc(r.tipo || 'Individual')}</dd></div></dl>${r.exemplo ? '<p class="nota">Perfil fictício, criado para a demonstração.</p>' : ''}</aside>
    <div>${meu && r.status === 'Aprovado' ? compositor(r) : ''}<div class="mural">${ps.map(p => publicacao(p, b)).join('') || '<p class="leve">Nenhuma publicação ainda.</p>'}</div></div></div></div>`;
  },
  cadastro() {
    return `<div class="miolo pagina formulario"><div class="lado">${Arte.cena('pintura', 'verde')}<h2>Como funciona</h2><ol><li>Você preenche o cadastro.</li><li>Recebe um protocolo na hora.</li><li>A Secretaria analisa.</li><li>Sua página entra no ar.</li></ol></div>
    <div id="area-cadastro"><h1>Crie sua página de artista</h1><p class="guia">Esta é uma demonstração. Use apenas dados fictícios.</p><form data-f="cadastro" class="campos">${camposCadastro()}<label class="largo marcar"><input type="checkbox" required><span>Entendo que nome artístico, categoria, localidade e apresentação ficam públicos, e que este protótipo salva tudo só neste navegador.</span></label><button class="bt largo">Enviar cadastro</button></form></div></div>`;
  },
  consultar() {
    return `<div class="miolo pagina estreita"><h1>Consultar protocolo</h1><p class="guia">Digite o número que você recebeu ao se cadastrar.</p><form data-f="consultar" class="busca"><label><input name="protocolo" required placeholder="CULT-${new Date().getFullYear()}-..." aria-label="Número do protocolo"></label><button class="bt">Consultar</button></form><div id="resultado" role="status"></div></div>`;
  }
};
const opcoesCat = () => ['', ...CATEGORIAS].map(c => `<option value="${c}" ${filtro.cat === c ? 'selected' : ''}>${c || 'Todas as categorias'}</option>`).join('');
const botaoSeguir = (r, b, c = 'seguir') => { const s = !!b.social.sigo[r.id]; return `<button class="${c} ${s ? 'seguindo' : ''}" data-a="seguir" data-id="${esc(r.id)}" aria-pressed="${s}" aria-label="${s ? 'Deixar de seguir' : 'Seguir'} ${esc(nomePublico(r))}">${s ? 'Seguindo' : 'Seguir'}</button>`; };
function listaArtistas() {
  const q = semAcento(filtro.q), l = artistas().filter(r => (!filtro.cat || r.categoria === filtro.cat) && semAcento([nomePublico(r), r.categoria, r.localidade, r.descricao].join(' ')).includes(q));
  return `<p class="conta" role="status">${plural(l.length, 'artista', 'artistas')}</p><div class="grade">${l.map(cartao).join('')}</div>${l.length ? '' : `<div class="vazio">${Arte.figura('mandacaru')}<p>Nenhum artista encontrado. Tente outra busca.</p></div>`}`;
}
function compositor(e) {
  if (!e) return `<div class="compor chamada"><p><b>É artista?</b> Entre para publicar, comentar e divulgar seus eventos.</p><button class="bt" data-a="entrar">Entrar</button></div>`;
  if (e.status !== 'Aprovado') return `<div class="compor chamada"><p><b>Falta pouco.</b> Você poderá publicar quando a Secretaria aprovar o seu cadastro.</p><a class="bt" href="${link(e)}">Ver minha página</a></div>`;
  return `<form class="compor" data-f="publicar">${rosto(e)}<div><textarea name="texto" required maxlength="600" aria-label="Nova publicação" placeholder="O que você anda criando?"></textarea><div id="previa"></div>
    <div class="campos-evento" hidden><label>Dia<input type="date" name="data" min="${diaLocal(new Date())}"></label><label>Hora<input type="time" name="hora"></label><label>Lugar<input name="local" maxlength="80"></label></div>
    <div class="ferramentas"><label class="mini">${icone('foto')}Foto<input type="file" id="foto-pub" accept="image/*" class="so-leitor"></label><button type="button" class="mini" data-a="evento" aria-pressed="false">${icone('agenda')}Evento</button><button class="bt">Publicar</button></div></div></form>`;
}

/* Navegação */
function rota() { const [, t = '', id = ''] = location.hash.split('/'); let d = id; try { d = decodeURIComponent(id); } catch { /* endereço incompleto */ } return [t && Object.hasOwn(telas, t) ? t : 'inicio', d]; }
function mostrar(topo) {
  const [t, id] = rota(); fotoNova = null;
  tela.innerHTML = telas[t](id); topoDoSite(t, id);
  document.title = { inicio: 'Mapa Cultural | Afogados da Ingazeira', mural: 'Mural', artistas: 'Artistas', agenda: 'Agenda', artista: tela.querySelector('h1')?.textContent, cadastro: 'Cadastro', consultar: 'Consultar protocolo' }[t] + (t === 'inicio' ? '' : ' | Mapa Cultural');
  if (topo) { scrollTo(0, 0); }
}
function topoDoSite(t, id) {
  const e = eu(), item = (r, ic, n) => `<a href="#/${r === 'inicio' ? '' : r}" ${t === r ? 'aria-current="page"' : ''}>${icone(ic)}<span>${n}</span></a>`;
  const meu = e && t === 'artista' && id === e.id;
  $('menu').innerHTML = item('inicio', 'casa', 'Início') + item('mural', 'mural', 'Mural') + item('artistas', 'gente', 'Artistas') + item('agenda', 'agenda', 'Agenda') +
    (e ? `<a class="so-celular" href="${link(e)}" ${meu ? 'aria-current="page"' : ''}>${icone('eu')}<span>Eu</span></a>` : `<button class="so-celular" data-a="entrar">${icone('eu')}<span>Entrar</span></button>`);
  $('conta').innerHTML = e ? `<a class="chip" href="${link(e)}">${rosto(e, 'p')}<span>${esc(nomePublico(e))}</span></a><button class="mini" data-a="sair">Sair</button>` : `<button class="mini" data-a="entrar">Entrar</button><a class="bt" href="#/cadastro">Cadastre-se</a>`;
}
function atualizar(id) {
  const el = $('pub-' + id), p = Banco.publicacoes({ todas: true }).find(x => x.id === id); if (!el || !p) return;
  const foco = document.activeElement?.closest?.('[data-a]')?.dataset.a; el.outerHTML = publicacao(p);
  if (foco) $('pub-' + id)?.querySelector(`[data-a="${foco}"]`)?.focus({ preventScroll: true });
}
function abrirEntrar(depois) {
  depoisDeEntrar = depois || null; const b = Banco.ler(), meus = b.cadastros.filter(r => !r.exemplo), ex = b.cadastros.filter(r => r.exemplo && r.status === 'Aprovado');
  const lin = r => `<button data-a="entrar-como" data-id="${esc(r.id)}">${rosto(r)}<span><b>${esc(nomePublico(r))}</b><small>${esc(r.categoria)}${r.status === 'Aprovado' ? '' : ', ' + { Pendente: 'em análise', Reprovado: 'não aprovado' }[r.status]}</small></span></button>`;
  $('janela').innerHTML = `<div class="topo-janela"><h2>Entrar como artista</h2><button class="mini" data-a="fechar">Fechar</button></div><p class="guia">Na demonstração não há senha. Escolha um perfil para experimentar o site como ele.</p><div class="perfis">${meus.length ? '<h3>Cadastrados neste navegador</h3>' + meus.map(lin).join('') : ''}<h3>Artistas de exemplo</h3>${ex.map(lin).join('')}</div><p><a href="#/cadastro" data-a="fechar-link">Ainda não tenho página</a></p>`;
  $('janela').showModal();
}
function abrirEditar() {
  const e = eu(); if (!e) return; fotoNova = null;
  $('janela').innerHTML = `<div class="topo-janela"><h2>Editar minha página</h2><button class="mini" data-a="fechar">Fechar</button></div><form data-f="perfil" class="campos"><label class="largo">Foto do perfil<input type="file" id="foto-perfil" accept="image/*"></label><label class="largo">Nome artístico<input name="artistico" maxlength="60" value="${esc(e.artistico)}"></label><label class="largo">Sobre a sua arte<textarea name="descricao" maxlength="400">${esc(e.descricao)}</textarea></label><button class="bt largo">Salvar</button></form>`;
  $('janela').showModal();
}

/* Viola: algumas notas dedilhadas, só quando a pessoa toca no violeiro. */
let audio;
function dedilhar() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    [196, 247, 294, 392, 349, 294, 247, 294].forEach((f, i) => {
      const t = audio.currentTime + .05 + i * .17, o = audio.createOscillator(), g = audio.createGain();
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + .9);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1);
    });
  } catch { /* navegador sem áudio */ }
}
const VERSOS = {
  violeiro: ['Música', 'Quem carrega uma viola nunca anda sozinho, não: leva o povo na garganta e a cidade no bordão.'],
  dancarina: ['Dança', 'Roda a saia, roda o mundo, roda quem quiser rodar. Nessa roda cabe todos, é só vir e dar o par.'],
  boi: ['Cultura popular', 'Lá vem o boi enfeitado, de estrela e fita na mão. Quem não corre dança junto no meio da multidão.'],
  ceramista: ['Artesanato', 'O barro chega calado, sai da mão querendo falar. Cada pote conta um dia de quem soube modelar.'],
  casarao: ['Patrimônio cultural', 'Parede velha tem boca pra quem sabe perguntar: conta festa, conta reza, conta quem morou por lá.']
};
function figura(el) {
  const f = el.dataset.fig, [cat, verso] = VERSOS[f], b = $('balao'), palco = b.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect(), larg = Math.min(300, palco.width - 24);
  document.querySelectorAll('.feira .on').forEach(x => x.classList.remove('on')); void el.getBoundingClientRect(); el.classList.add('on');
  b.innerHTML = `<p>${verso}</p><button data-a="categoria" data-cat="${cat}">Ver ${cat}</button>`;
  b.style.width = larg + 'px'; b.style.left = Math.max(12, Math.min(palco.width - larg - 12, r.left - palco.left + r.width / 2 - larg / 2)) + 'px'; b.classList.add('on');
  if (f === 'violeiro') dedilhar();
}

/* Ações */
const salvar = fn => { const ok = Banco.mudar(fn); if (!ok) aviso(SEM_ESPACO); return ok; };
const alternar = (campo, id) => salvar(b => { b.social[campo][id] ? delete b.social[campo][id] : b.social[campo][id] = 1; });
const acoes = {
  figura,
  curtir(el) { if (alternar('curti', el.dataset.id)) atualizar(el.dataset.id); },
  comentarios(el) { const id = el.dataset.id; abertos.has(id) ? abertos.delete(id) : abertos.add(id); atualizar(id); },
  seguir(el) { if (!alternar('sigo', el.dataset.id)) return; const id = el.dataset.id; mostrar(); tela.querySelector(`[data-a="seguir"][data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); },
  async compartilhar(el) {
    const url = location.href.split('#')[0] + '#/artista/' + encodeURIComponent(el.dataset.id);
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'Mapa Cultural', url }); else { await navigator.clipboard.writeText(url); aviso('Link da página copiado.'); } }
    catch (e) { if (e.name !== 'AbortError') aviso('Copie o endereço: ' + url); }
  },
  denunciar(el) { if (salvar(b => { const p = b.social.publicacoes.find(x => x.id === el.dataset.id); if (p) p.denuncias = (p.denuncias || 0) + 1; })) { el.disabled = true; aviso('Denúncia enviada para a Secretaria analisar.'); } },
  apagar(el) { if (confirm('Apagar esta publicação?') && salvar(b => { b.social.publicacoes = b.social.publicacoes.filter(p => p.id !== el.dataset.id || p.autor !== b.social.eu); })) mostrar(); },
  aba(el) { aba = el.dataset.v; mostrar(); },
  ficha(el) { filtro.cat = el.dataset.cat; document.querySelectorAll('.fichas button').forEach(x => x.setAttribute('aria-pressed', x === el)); $('lista').innerHTML = listaArtistas(); },
  categoria(el) { filtro = { cat: el.dataset.cat, q: '' }; location.hash = '#/artistas'; },
  entrar() { abrirEntrar(); },
  'entrar-como'(el) {
    if (!salvar(b => { b.social.eu = el.dataset.id; })) return; const f = depoisDeEntrar; $('janela').close(); mostrar(); aviso('Agora você está como ' + nomePublico(eu()) + '.'); f?.();
  },
  sair() { if (salvar(b => { b.social.eu = null; })) mostrar(); },
  editar() { abrirEditar(); }, fechar() { $('janela').close(); }, 'fechar-link'() { $('janela').close(); },
  evento(el) { const c = tela.querySelector('.campos-evento'); c.hidden = !c.hidden; el.setAttribute('aria-pressed', !c.hidden); c.querySelectorAll('input').forEach(i => { i.required = !c.hidden; }); },
  'tirar-foto'() { fotoNova = null; $('previa').innerHTML = ''; }
};
const envios = {
  comentar(f) {
    const texto = f.texto.value.trim(), id = f.dataset.id; if (!texto) return;
    const comentar = () => {
      const e = eu(); if (e?.status !== 'Aprovado') { aviso('Você poderá comentar quando o cadastro for aprovado.'); return; }
      if (salvar(b => { const p = b.social.publicacoes.find(x => x.id === id); if (!p) return false; (p.comentarios ||= []).push({ autor: e.id, texto, criado: new Date().toISOString() }); })) { abertos.add(id); atualizar(id); }
    };
    eu() ? comentar() : abrirEntrar(comentar);
  },
  publicar(f) {
    const e = eu(), texto = f.texto.value.trim(); if (!texto || e?.status !== 'Aprovado') return;
    const p = { id: Banco.novoId(), autor: e.id, texto, criado: new Date().toISOString(), curtidas: 0, comentarios: [] };
    if (fotoNova) p.foto = fotoNova;
    if (!f.querySelector('.campos-evento').hidden) { p.evento = { data: f.data.value, hora: f.hora.value, local: f.local.value.trim() }; if (!p.foto) { p.arte = Arte.DA_CATEGORIA[e.categoria]; p.cor = 'amarelo'; } }
    if (salvar(b => { b.social.publicacoes.push(p); })) { aba = 'todas'; filtro.cat = ''; mostrar(); aviso('Publicado!'); }
  },
  cadastro(f) {
    const r = Object.fromEntries(new FormData(f)); for (const k in r) r[k] = r[k].trim();
    if (!r.nome || !r.localidade) { aviso('Preencha o nome e a localidade.'); return; }
    Object.assign(r, { id: Banco.codigo(), status: 'Pendente', created: new Date().toISOString() });
    if (!salvar(b => { b.cadastros.push(r); b.social.eu = r.id; })) return;
    topoDoSite('cadastro');
    $('area-cadastro').innerHTML = `<div class="recibo"><h1>Cadastro enviado!</h1><p>Guarde o seu protocolo:</p><strong>${esc(r.id)}</strong><p>Agora a Secretaria analisa as informações. Você já pode ver como a sua página vai ficar.</p><p class="botoes"><a class="bt" href="${link(r)}">Ver minha página</a><a class="bt vazado" href="#/mural">Ir para o mural</a></p></div>`;
    scrollTo(0, 0);
  },
  consultar(f) {
    const id = f.protocolo.value.trim().toUpperCase(), r = Banco.ler().cadastros.find(x => x.id.toUpperCase() === id);
    $('resultado').innerHTML = r ? `<div class="situacao ${esc(r.status)}"><b>${{ Pendente: 'Em análise', Aprovado: 'Aprovado', Reprovado: 'Não aprovado' }[r.status]}</b><p>${{ Pendente: 'A Secretaria ainda está analisando este cadastro.', Aprovado: 'A página já está no ar.', Reprovado: 'Procure a Secretaria para saber o que corrigir.' }[r.status]}</p>${r.status === 'Aprovado' ? `<a class="bt" href="${link(r)}">Ver página</a>` : ''}</div>` : '<div class="situacao"><b>Protocolo não encontrado</b><p>Confira o número e tente de novo. Na demonstração, a consulta só funciona no navegador em que o cadastro foi feito.</p></div>';
  },
  perfil(f) {
    const foto = fotoNova, v = { artistico: f.artistico.value.trim(), descricao: f.descricao.value.trim() };
    if (salvar(b => { const r = b.cadastros.find(x => x.id === b.social.eu); if (!r) return false; Object.assign(r, v); if (foto) r.foto = foto; })) { $('janela').close(); mostrar(); aviso('Página atualizada.'); }
  }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && Object.hasOwn(acoes, el.dataset.a)) acoes[el.dataset.a](el); else if (!e.target.closest('#balao')) $('balao')?.classList.remove('on'); });
document.addEventListener('keydown', e => { const el = e.target.closest?.('g[data-a]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); figura(el); } });
document.addEventListener('submit', e => { const f = e.target.dataset.f; if (f && Object.hasOwn(envios, f)) { e.preventDefault(); envios[f](e.target); } });
document.addEventListener('input', e => { if (e.target.id === 'q') { filtro.q = e.target.value; $('lista').innerHTML = listaArtistas(); } });
document.addEventListener('change', async e => {
  if (e.target.id === 'cat-mural') { filtro.cat = e.target.value; mostrar(); return; }
  if (e.target.id !== 'foto-pub' && e.target.id !== 'foto-perfil') return;
  const arq = e.target.files[0]; if (!arq) return;
  try { fotoNova = await reduzirFoto(arq, e.target.id === 'foto-perfil' ? 400 : 900); if ($('previa') && e.target.id === 'foto-pub') $('previa').innerHTML = `<img src="${fotoNova}" alt="Foto escolhida"><button type="button" class="mini" data-a="tirar-foto">Tirar foto</button>`; }
  catch { aviso('Não consegui abrir essa imagem. Tente JPG ou PNG.'); }
  if (e.target.id === 'foto-pub') e.target.value = '';
});
addEventListener('hashchange', () => { if ($('janela').open) $('janela').close(); mostrar(true); });
// Outra aba (por exemplo, a gestão) mudou algo: atualiza, sem apagar o que a pessoa está digitando.
addEventListener('storage', () => { const escrevendo = [...tela.querySelectorAll('textarea,input:not([type=checkbox]):not(#q)')].some(x => x.value); if (!escrevendo && !tela.querySelector('.recibo') && !$('janela').open) mostrar(); });
$('marca').innerHTML = Arte.marca();
mostrar();
