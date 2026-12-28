// Dados da demonstração. Tudo fica salvo só neste navegador (localStorage).
const CATEGORIAS = ['Música', 'Artesanato', 'Dança', 'Teatro', 'Literatura', 'Audiovisual', 'Artes visuais', 'Cultura popular', 'Patrimônio cultural', 'Produção cultural', 'Outros'];
const SITUACOES = ['Pendente', 'Aprovado', 'Reprovado'];

const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAcento = x => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nomePublico = r => r.artistico || r.nome;
const fotoValida = f => typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f);
const diaLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daquiADias = n => { const d = new Date(); d.setDate(d.getDate() + n); return diaLocal(d); };

// Guarda no navegador. Se ele bloquear o armazenamento, usa a memória da página.
const Guarda = (() => {
  try { localStorage.setItem('mapa-teste', '1'); localStorage.removeItem('mapa-teste'); return localStorage; }
  catch { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } }; }
})();

const Banco = (() => {
  const CADASTROS = 'cultura-afogados-v1', SOCIAL = 'mapa-cultural-social-v1';

  const artista = (n, nome, artistico, categoria, genero, localidade, zona, tipo, descricao, retrato, seguidores, status = 'Aprovado') => ({
    id: 'CULT-EXEMPLO-' + String(n).padStart(2, '0'), nome, artistico, email: `exemplo${n}@example.com`, telefone: '(87) 5555-01' + String(n).padStart(2, '0'),
    nascimento: `${1960 + n * 3}-0${n % 9 + 1}-15`, genero, categoria, localidade, zona, tipo, descricao, retrato, seguidores, status, exemplo: true, created: new Date().toISOString()
  });
  const exemplos = () => [
    artista(1, 'Tião Exemplo', 'Tião da Viola', 'Música', 'Homem', 'São Francisco', 'Urbana', 'Individual', 'Violeiro e repentista. Canto de improviso em feira, festa de sítio e onde houver roda de cantoria.', { cabelo: 'couro', pele: 1, barba: 'preta', fundo: 'amarelo', roupa: '#fff' }, 214),
    artista(2, 'Zefa Exemplo', 'Zefa do Barro', 'Artesanato', 'Mulher', 'Zona rural', 'Rural', 'Individual', 'Faço pote, panela e boneca de barro como aprendi com a minha avó. Dou oficina para quem quiser botar a mão na massa.', { cabelo: 'lenco', pele: 2, fundo: 'azul', roupa: '#0b6b55' }, 187),
    artista(3, 'Lia Exemplo', 'Lia Rodopio', 'Dança', 'Mulher', 'Centro', 'Urbana', 'Individual', 'Dançarina e professora. Xaxado, coco e ciranda, com turma aberta para todas as idades.', { cabelo: 'crespo', pele: 0, fundo: 'vermelho', roupa: '#ffc02e' }, 342),
    artista(4, 'Grupo Exemplo Boi Estrela', 'Boi Estrela da Tarde', 'Cultura popular', 'Prefiro não informar', 'São Francisco', 'Urbana', 'Coletivo', 'Brincadeira de boi com 18 participantes, do bordado da saia ao toque do tambor.', { cabelo: 'palha', pele: 1, fundo: 'verde', roupa: '#d93a24' }, 421),
    artista(5, 'Dora Exemplo', 'Dora Cordelista', 'Literatura', 'Mulher', 'Centro', 'Urbana', 'Individual', 'Escrevo e imprimo folhetos de cordel. Verso de sertão, de amor e de assombração.', { cabelo: 'coque', pele: 3, oculos: true, fundo: 'azul', roupa: '#d93a24' }, 158),
    artista(6, 'Companhia Exemplo de Teatro', 'Cia. Lamparina', 'Teatro', 'Prefiro não informar', 'Centro', 'Urbana', 'Coletivo', 'Teatro de rua feito com pouca luz e muita história. Nove pessoas entre palco, figurino e música.', { cabelo: 'longo', pele: 2, fundo: 'verde', roupa: '#17120f' }, 263),
    artista(7, 'Caio Exemplo', 'Caio Retina', 'Audiovisual', 'Homem', 'Centro', 'Urbana', 'Individual', 'Documentários curtos sobre gente, ofício e memória do sertão.', { cabelo: 'curto', pele: 0, oculos: true, fundo: 'vermelho', roupa: '#8fd0e0' }, 129),
    artista(8, 'Inês Exemplo', 'Inês Mandacaru', 'Artes visuais', 'Não binário', 'São Francisco', 'Urbana', 'Individual', 'Pintura em muro e tela. Procuro paredes que queiram virar paisagem.', { cabelo: 'longo', pele: 1, fundo: 'amarelo', roupa: '#0b6b55' }, 236),
    artista(9, 'Mestre Exemplo Biu', 'Mestre Biu do Fole', 'Música', 'Homem', 'Zona rural', 'Rural', 'Individual', 'Sanfoneiro há mais de quarenta anos. Forró pé de serra e conversa boa.', { cabelo: 'grisalho', pele: 2, barba: 'branca', fundo: 'verde', roupa: '#d93a24' }, 305),
    artista(10, 'Associação Exemplo Casa da Memória', 'Casa da Memória', 'Patrimônio cultural', 'Prefiro não informar', 'Centro', 'Urbana', 'Organização', 'Guardamos fotos, objetos e histórias contadas pelas famílias da cidade.', { cabelo: 'grisalho', pele: 1, oculos: true, fundo: 'azul', roupa: '#17120f' }, 176),
    artista(11, 'Paulo Exemplo', 'Paulo Palco Aberto', 'Produção cultural', 'Homem', 'São Francisco', 'Urbana', 'Individual', 'Organizo saraus e feiras para juntar artista e público.', { cabelo: 'curto', pele: 2, fundo: 'amarelo', roupa: '#0b6b55' }, 0, 'Pendente'),
    artista(12, 'Rita Exemplo', 'Rita das Rendas', 'Artesanato', 'Mulher', 'Zona rural', 'Rural', 'Individual', 'Renda e bordado feitos à mão, por encomenda.', { cabelo: 'palha', pele: 0, fundo: 'vermelho', roupa: '#fff' }, 0, 'Pendente')
  ];
  const A = n => 'CULT-EXEMPLO-' + String(n).padStart(2, '0');
  // "faz" (horas atrás) e "daqui" (dias à frente) mantêm os exemplos sempre recentes.
  const publicacoes = () => [
    { id: 'ex1', autor: A(3), faz: 2, arte: 'dancarina', cor: 'azul', texto: 'Turma nova de ciranda! Não precisa saber dançar, só precisa dar a mão para quem estiver do lado.', curtidas: 48, comentarios: [{ autor: A(4), texto: 'O boi vai aparecer por aí para rodar junto.', faz: 1 }, { autor: A(8), texto: 'Guarda um lugar na roda para mim!', faz: 1 }] },
    { id: 'ex2', autor: A(1), faz: 5, arte: 'violeiro', cor: 'verde', texto: 'Afinei a viola cedo\npra cantar no meu lugar.\nQuem passar por essa feira\npode parar e escutar.', curtidas: 73, comentarios: [{ autor: A(5), texto: 'Esse verso já pede um folheto.', faz: 3 }] },
    { id: 'ex3', autor: A(6), faz: 20, arte: 'mascaras', cor: 'vermelho', evento: { daqui: 6, hora: '19:30', local: 'Praça no Centro' }, texto: 'Estreia de "O Homem que Guardava a Chuva". Teatro de rua, de graça, traga sua cadeira.', curtidas: 91, comentarios: [{ autor: A(7), texto: 'Vou levar a câmera!', faz: 12 }] },
    { id: 'ex4', autor: A(2), faz: 27, arte: 'ceramista', cor: 'azul', texto: 'Fornada nova saindo. Os potes maiores levaram três dias secando na sombra antes de ir para o fogo.', curtidas: 56, comentarios: [] },
    { id: 'ex5', autor: A(8), faz: 32, arte: 'pintura', cor: 'amarelo', texto: 'Terminei a paisagem que faltava na parede da sala de ensaio. Qual muro vem agora?', curtidas: 64, comentarios: [{ autor: A(6), texto: 'O nosso! Já estamos separando a tinta.', faz: 30 }] },
    { id: 'ex6', autor: A(4), faz: 49, arte: 'boi', cor: 'amarelo', evento: { daqui: 13, hora: '16:00', local: 'Bairro São Francisco' }, texto: 'Ensaio aberto do Boi Estrela da Tarde. Criança pode bordar uma fita para prender na saia do boi.', curtidas: 102, comentarios: [] },
    { id: 'ex7', autor: A(9), faz: 54, arte: 'sanfona', cor: 'vermelho', texto: 'O fole estava rasgado, mandei remendar e voltou cantando mais bonito. Sábado tem forró.', curtidas: 87, comentarios: [{ autor: A(1), texto: 'Levo a viola, mestre.', faz: 50 }] },
    { id: 'ex8', autor: A(5), faz: 74, arte: 'cordel', cor: 'azul', texto: 'Folheto novo pendurado no cordão: "A Moça que Ensinou o Rio a Ler".', curtidas: 39, comentarios: [] },
    { id: 'ex9', autor: A(7), faz: 98, arte: 'camera', cor: 'verde', evento: { daqui: 20, hora: '18:30', local: 'Casa da Memória' }, texto: 'Exibição de três curtas sobre ofícios antigos, com conversa depois da sessão.', curtidas: 44, comentarios: [] },
    { id: 'ex10', autor: A(10), faz: 121, arte: 'casarao', cor: 'vermelho', texto: 'Você tem foto antiga da sua rua? Traga para digitalizar. A original volta com você para casa.', curtidas: 68, comentarios: [{ autor: A(2), texto: 'Tenho uma da minha avó na beira do forno.', faz: 100 }] }
  ];

  const lista = (chave, padrao) => { try { return JSON.parse(Guarda.getItem(chave)) ?? padrao; } catch { return padrao; } };
  const horasAtras = h => new Date(Date.now() - h * 36e5).toISOString();

  // Sempre lê o que está salvo agora, para uma aba não apagar o que a outra gravou.
  function ler() {
    let cadastros = lista(CADASTROS, []); if (!Array.isArray(cadastros)) cadastros = [];
    const s = lista(SOCIAL, {}) || {};
    return { cadastros, social: { semente: false, publicacoes: [], curti: {}, sigo: {}, eu: null, ...s } };
  }
  function gravar(b) {
    const antes = Guarda.getItem(CADASTROS);
    try {
      Guarda.setItem(CADASTROS, JSON.stringify(b.cadastros));
      Guarda.setItem(SOCIAL, JSON.stringify(b.social));
      return true;
    } catch {
      try { antes === null ? Guarda.removeItem(CADASTROS) : Guarda.setItem(CADASTROS, antes); } catch { /* sem espaço */ }
      return false;
    }
  }
  const mudar = fn => { const b = ler(); return fn(b) === false ? false : gravar(b); };
  const semear = b => {
    const tem = new Set(b.cadastros.map(r => r.id));
    b.cadastros.push(...exemplos().filter(r => !tem.has(r.id)));
    const pubs = new Set(b.social.publicacoes.map(p => p.id));
    b.social.publicacoes.push(...publicacoes().filter(p => !pubs.has(p.id)));
    b.social.semente = true;
  };
  if (!ler().social.semente) mudar(semear);

  const arrumar = p => ({
    ...p, criado: p.criado || horasAtras(p.faz || 0),
    evento: p.evento && { ...p.evento, data: p.evento.data || daquiADias(p.evento.daqui) },
    comentarios: (p.comentarios || []).map(c => ({ ...c, criado: c.criado || horasAtras(c.faz || 0) }))
  });

  return {
    ler, mudar,
    publicacoes({ todas = false } = {}) {
      const b = ler(), ok = new Set(b.cadastros.filter(r => r.status === 'Aprovado').map(r => r.id));
      return b.social.publicacoes.map(arrumar).filter(p => todas || (!p.oculto && ok.has(p.autor))).sort((a, c) => c.criado.localeCompare(a.criado));
    },
    codigo: () => 'CULT-' + new Date().getFullYear() + '-' + (crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)).toUpperCase(),
    novoId: () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    excluirArtista: id => mudar(b => {
      b.cadastros = b.cadastros.filter(r => r.id !== id);
      b.social.publicacoes = b.social.publicacoes.filter(p => p.autor !== id);
      b.social.publicacoes.forEach(p => { p.comentarios = (p.comentarios || []).filter(c => c.autor !== id); });
      if (b.social.eu === id) b.social.eu = null;
    }),
    recomecar: () => mudar(b => { b.cadastros = []; b.social = { publicacoes: [], curti: {}, sigo: {}, eu: null }; semear(b); }),
    // Aceita o backup novo e também o antigo, que era só a lista de cadastros.
    restaurar(x) {
      const cad = Array.isArray(x) ? x : x?.cadastros, pubs = Array.isArray(x) ? [] : x?.publicacoes;
      const texto = v => v === undefined || typeof v === 'string';
      const ok = Array.isArray(cad) && Array.isArray(pubs) &&
        cad.every(r => r && typeof r.id === 'string' && typeof r.nome === 'string' && CATEGORIAS.includes(r.categoria) && SITUACOES.includes(r.status)) &&
        new Set(cad.map(r => r.id)).size === cad.length &&
        pubs.every(p => p && typeof p.id === 'string' && typeof p.autor === 'string' && texto(p.texto) && texto(p.criado) && (p.comentarios === undefined || Array.isArray(p.comentarios) && p.comentarios.every(c => c && typeof c.autor === 'string' && texto(c.texto) && texto(c.criado)))) &&
        new Set(pubs.map(p => p.id)).size === pubs.length;
      if (!ok) return false;
      return mudar(b => { b.cadastros = cad; b.social.publicacoes = pubs; if (!cad.some(r => r.id === b.social.eu)) b.social.eu = null; });
    }
  };
})();

const Rosto = r => fotoValida(r?.foto) ? `<img src="${r.foto}" alt="">` : r?.exemplo && r.retrato ? Arte.retrato(r.retrato)
  : `<span class="inicial">${esc((nomePublico(r || { nome: '?' }).trim()[0] || '?').toUpperCase())}</span>`;

// Reduz a foto antes de salvar, porque o navegador guarda poucos megabytes.
function reduzirFoto(arquivo, lado = 900) {
  return new Promise((ok, erro) => {
    const url = URL.createObjectURL(arquivo), img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); erro(Error('foto')); };
    img.src = url;
  });
}

let relogioAviso;
function aviso(texto) {
  const el = document.getElementById('aviso'); el.textContent = texto; el.classList.add('on');
  clearTimeout(relogioAviso); relogioAviso = setTimeout(() => el.classList.remove('on'), 3800);
}
// Pergunta dentro da própria página. Devolve true ou false.
function confirmar(texto, acao) {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.className = 'pergunta';
    d.innerHTML = `<form method="dialog"><p>${esc(texto)}</p><div class="botoes"><button class="bt vazado" value="nao">Cancelar</button><button class="bt" value="sim">${esc(acao)}</button></div></form>`;
    d.onclose = () => { d.remove(); ok(d.returnValue === 'sim'); };
    document.body.append(d); d.showModal();
  });
}
const SEM_ESPACO = 'Não foi possível salvar neste navegador. Tente uma foto menor.';

const camposCadastro = () => {
  const op = (l, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + l.map(x => `<option>${x}</option>`).join('');
  return `<label>Nome completo<input name="nome" required autocomplete="name" maxlength="120"></label>
  <label>Nome artístico<input name="artistico" maxlength="60" placeholder="É o que aparece na sua página"></label>
  <label>Categoria cultural<select name="categoria" required>${op(CATEGORIAS, 'Selecione')}</select></label>
  <label>Tipo de atuação<select name="tipo">${op(['Individual', 'Coletivo', 'Organização'])}</select></label>
  <label>Localidade<input name="localidade" required maxlength="60" placeholder="Bairro, comunidade ou sítio"></label>
  <label>Zona<select name="zona">${op(['Urbana', 'Rural'])}</select></label>
  <label class="largo">Sobre a sua arte<textarea name="descricao" maxlength="400" placeholder="Conte o que você faz. Este texto aparece na sua página."></textarea></label>
  <fieldset class="largo"><legend>Só a Secretaria vê estes dados</legend>
  <label>E-mail<input name="email" type="email" required autocomplete="email"></label>
  <label>Telefone<input name="telefone" type="tel" required autocomplete="tel"></label>
  <label>Data de nascimento<input name="nascimento" type="date" required max="${diaLocal(new Date())}"></label>
  <label>Gênero<select name="genero" required>${op(['Mulher', 'Homem', 'Não binário', 'Prefiro não informar', 'Outro'], 'Selecione')}</select></label></fieldset>`;
};
