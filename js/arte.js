// Ilustrações do site, desenhadas em SVG com inspiração na xilogravura de cordel.
// Nada aqui depende de internet: tudo é gerado no próprio navegador.
const Arte = (() => {
  const T = '#17120f', AM = '#ffc02e', VM = '#d93a24', VD = '#0b6b55', AZ = '#8fd0e0', BR = '#fff';
  const PELES = ['#6b3a22', '#8d5231', '#b87546', '#dba377'];

  // Corte de goiva: um risco que começa largo e termina em ponta.
  const corte = (x1, y1, x2, y2, l = 5, cor = T) => {
    const c = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / c * l / 2, ny = (x2 - x1) / c * l / 2;
    const n = v => v.toFixed(1);
    return `<path d="M${n(x1 + nx)} ${n(y1 + ny)}L${n(x2)} ${n(y2)}L${n(x1 - nx)} ${n(y1 - ny)}z" fill="${cor}" stroke="none"/>`;
  };
  const cortes = (lista, l, cor) => lista.map(p => corte(...p, l, cor)).join('');
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const raios = (cx, cy, r1, r2, n, l, cor) => serie(n, i => {
    const a = i / n * Math.PI * 2, r = i % 2 ? r2 : r1 + (r2 - r1) * .62;
    return corte(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r, cy + Math.sin(a) * r, l, cor);
  });
  const g = (s, extra = '') => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" ${extra}>${s}</g>`;
  const p = (d, f = T, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
  const linha = (d, l = 5, cor = T) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}"/>`;
  const olho = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${T}" stroke="none"/>`;
  const rosto = (cx, cy, pele) =>
    p(`M${cx - 23} ${cy - 22}Q${cx - 25} ${cy + 14} ${cx} ${cy + 29}Q${cx + 25} ${cy + 14} ${cx + 23} ${cy - 22}z`, pele) +
    olho(cx - 9, cy - 4) + olho(cx + 9, cy - 4) + linha(`M${cx} ${cy - 2}l-4 10h5`, 3) + linha(`M${cx - 8} ${cy + 15}q8 6 16 0`, 3.5);

  // Figuras: cada uma ocupa uma caixa de 200 x 320, com os pés em y = 316.
  const fig = {
    sol: () => g(raios(100, 160, 62, 98, 28, 13, T) + `<circle cx="100" cy="160" r="54" fill="${VM}"/>` +
      cortes([[62, 140, 76, 132], [138, 140, 124, 132], [70, 190, 82, 182], [130, 190, 118, 182]], 5, T) +
      `<circle cx="82" cy="152" r="5" fill="${T}" stroke="none"/><circle cx="118" cy="152" r="5" fill="${T}" stroke="none"/>` +
      linha('M100 152l-6 18h9', 4) + linha('M80 184q20 14 40 0', 5)),

    mandacaru: () => g(
      p('M82 316V74q0-26 20-26t20 26V316z', VD) +
      p('M82 214H56q-22 0-22-24v-46q0-15 14-15t14 15v36q0 6 6 6h14z', VD) +
      p('M122 184h26q22 0 22-24v-50q0-15-14-15t-14 15v40q0 6-6 6h-14z', VD) +
      serie(7, i => corte(95, 86 + i * 32, 95, 110 + i * 32, 5, T)) + serie(7, i => corte(110, 98 + i * 32, 110, 122 + i * 32, 5, AM)) +
      serie(2, i => corte(48, 146 + i * 22, 48, 162 + i * 22, 4, T) + corte(156, 112 + i * 22, 156, 128 + i * 22, 4, T)) +
      p('M102 48q-18-8-14-24 9 2 14 10 5-8 14-10 4 16-14 24z', VM)),

    violeiro: (pele = PELES[1]) => g(
      p('M70 206L62 304h30l10-70 8 70h30l-8-98z', T) + p('M56 304h38v12H48q0-10 8-12zM108 304h38q8 2 8 12h-46z', VM) +
      cortes([[76, 226, 73, 290], [125, 226, 130, 290]], 4, BR) +
      p('M66 112q34-14 68 0l8 100H60z', BR) + serie(5, i => corte(72, 130 + i * 15, 88, 128 + i * 15, 4, T)) +
      p('M90 92h20v20q-10 10-20 0z', pele) + rosto(100, 74, pele) +
      p('M44 58q56-58 112 0-56 12-112 0z', '#a5562a') + p('M66 40q34-44 68 0', '#a5562a') +
      `<path d="M100 26l3.500 7 8 1-6 5.500 1.500 8-7-4-7 4 1.500-8-6-5.500 8-1z" fill="${AM}" stroke="none"/>` + linha('M54 57q46 8 92 0', 3, AM) +
      // viola
      `<g transform="rotate(-24 100 172)">` + p('M126 164h68v12h-68z', T) + p('M190 159h20v22h-20z', VM) +
      p('M22 170q0-34 34-34 18 0 26 12 8-8 22-8 26 0 26 30t-26 30q-14 0-22-8-8 12-26 12-34 0-34-34z', '#e58a2b') +
      `<circle cx="96" cy="170" r="12" fill="${T}"/>` + p('M42 156h8v28h-8z', T) +
      linha('M46 164H200M46 170H200M46 176H200', 1.6, BR) + serie(4, i => corte(56 + i * 7, 190, 62 + i * 7, 198, 3, T)) + `</g>` +
      // braços
      p('M66 114q-24 14-24 48 0 26 36 26l4-16q-18-2-18-14l12-24z', BR) + `<circle cx="84" cy="180" r="10" fill="${pele}"/>` +
      p('M134 114q24 8 34 34l-14 8-22-18z', BR) + `<circle cx="161" cy="149" r="10" fill="${pele}"/>`),

    dancarina: (pele = PELES[0]) => g(
      p('M84 268l-4 40h16l4-40zM112 268l10 38 15-4-9-38z', pele) + p('M74 306h24v10H68zM120 306l20-7 6 9-24 8z', T) +
      p('M82 158Q12 196 4 268q24 18 48 2 24 18 48 2 24 18 48 0 24 16 48-4-8-72-78-110z', VM) +
      linha('M22 236q24 16 44 2 20 16 40 0 20 16 40 0 18 14 38-2', 7, AM) +
      cortes([[80, 176, 46, 226], [90, 180, 72, 228], [102, 180, 104, 230], [112, 178, 134, 228], [120, 174, 158, 222]], 6, T) +
      cortes([[30, 252, 30, 268], [76, 252, 76, 268], [124, 252, 124, 268], [170, 250, 170, 266]], 5, BR) +
      p('M78 112q22-12 44 0l-2 50H82z', AM) + cortes([[88, 122, 88, 150], [100, 124, 100, 154], [112, 122, 112, 150]], 4, T) +
      p('M91 92h18v18q-9 8-18 0z', pele) +
      p('M70 78q-4-46 30-46t30 46q0 16-8 18-22-30-44 0-8-2-8-18z', T) + rosto(100, 74, pele) + p('M76 60q24-30 48 0-24-8-48 0z', T) +
      `<circle cx="126" cy="46" r="12" fill="${VM}"/><circle cx="126" cy="46" r="3" fill="${AM}" stroke="none"/>` +
      p('M80 114Q44 104 32 52l12-6q14 40 44 50z', pele) + p('M120 114q36-6 56-44l-12-8q-18 28-48 34z', pele)),

    ceramista: (pele = PELES[2]) => g(
      p('M58 306q-8-84 20-104h52q26 22 14 104z', VD) + cortes([[78, 220, 70, 290], [94, 220, 92, 294], [110, 220, 116, 294], [126, 220, 134, 286]], 5, T) +
      p('M52 304h44v12H46zM108 304h40l6 12h-46z', T) +
      p('M68 114q32-14 64 0l4 92H64z', BR) + `<g fill="${VM}" stroke="none"><circle cx="82" cy="132" r="4"/><circle cx="118" cy="132" r="4"/><circle cx="100" cy="124" r="4"/></g>` +
      p('M91 94h18v18q-9 8-18 0z', pele) + rosto(100, 76, pele) + p('M72 74q-4-44 28-44t28 44q-28-26-56 0z', VM) + `<g fill="${AM}" stroke="none"><circle cx="88" cy="46" r="3.500"/><circle cx="104" cy="42" r="3.500"/><circle cx="117" cy="52" r="3.500"/></g>` +
      p('M80 142h40l-4 12q30 16 26 46-4 28-28 34H86q-24-6-28-34-4-30 26-46z', '#c9602f') +
      linha('M62 182h76', 5) + linha('M64 206l9-14 9 14 9-14 9 14 9-14 9 14 9-14 9 14', 4, AM) + cortes([[70, 172, 88, 160], [84, 226, 108, 224]], 5, T) +
      p('M68 116q-28 20-24 62 2 16 22 18l4-14q-10-4-8-16l14-22z', BR) + `<circle cx="66" cy="190" r="9" fill="${pele}"/>` +
      p('M132 116q28 20 24 62-2 16-22 18l-4-14q10-4 8-16l-14-22z', BR) + `<circle cx="134" cy="190" r="9" fill="${pele}"/>`),

    boi: () => g(
      p('M34 196l-8 112h22l10-70zM150 196l10 112h22l-6-116z', T) +
      p('M20 150Q24 112 90 112t98 30q12 60-4 112-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 10-26-4-6-60-8-100z', T) +
      linha('M30 226q14 14 28 0 14 14 28 0 14 14 28 0 14 14 28 0 14 14 34-2', 7, VM) +
      `<circle cx="112" cy="170" r="25" fill="${VM}" stroke="${AM}"/>` + `<g transform="translate(112 170) scale(.4)">${raios(0, 0, 14, 50, 16, 14, BR)}</g>` +
      `<g fill="${AM}" stroke="none"><circle cx="156" cy="152" r="6"/><circle cx="160" cy="196" r="6"/><circle cx="76" cy="204" r="6"/><circle cx="80" cy="138" r="6"/></g>` +
      p('M22 98Q-10 76 4 42q4 28 30 34zM74 98q32-22 18-56-4 28-30 34z', BR) +
      p('M20 90q28-26 56 0l-6 62q-22 28-44 0z', T, `stroke="${AM}"`) + p('M30 144q18-10 36 0-2 24-18 24t-18-24z', '#dba377') +
      `<circle cx="36" cy="108" r="6" fill="${BR}" stroke="none"/><circle cx="60" cy="108" r="6" fill="${BR}" stroke="none"/>` + `<circle cx="42" cy="153" r="3" fill="${T}" stroke="none"/><circle cx="54" cy="153" r="3" fill="${T}" stroke="none"/>` +
      p('M48 76l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z', VM, 'stroke="none"') + linha('M188 146q14 34 2 78', 6) + p('M184 220h12l4 24h-18z', VM)),

    sanfona: () => g(
      p('M26 96h44v140H26z', VM) + p('M130 96h44v140h-44z', VM) +
      serie(6, i => p(`M${70 + i * 10} ${i % 2 ? 90 : 104}L${80 + i * 10} ${i % 2 ? 104 : 90}V${i % 2 ? 228 : 242}L${70 + i * 10} ${i % 2 ? 242 : 228}z`, i % 2 ? T : BR)) +
      serie(8, i => `<rect x="30" y="${106 + i * 15}" width="24" height="12" fill="${BR}" stroke-width="3"/>`) +
      serie(12, i => `<circle cx="${144 + i % 2 * 16}" cy="${114 + Math.floor(i / 2) * 21}" r="5" fill="${AM}" stroke-width="3"/>`) +
      linha('M36 96Q50 52 96 72', 7) + linha('M164 96q-10-38-50-30', 7)),

    mascaras: () => g(
      `<g transform="rotate(10 128 190)">` + p('M82 130q46 18 92 0 8 96-46 122-54-26-46-122z', VD) + p('M98 170q12-12 24 0-12 8-24 0zM134 170q12-12 24 0-12 8-24 0z', T) + p('M106 224q22-26 44 0-22-10-44 0z', T) + `</g>` +
      `<g transform="rotate(-10 72 130)">` + p('M24 66q48 20 96 0 8 102-48 128-56-26-48-128z', BR) + p('M40 110q12-14 26 0-14 6-26 0zM78 110q12-14 26 0-14 6-26 0z', T) + p('M44 142q28 14 56 0-8 32-28 32t-28-32z', VM) + linha('M72 116l-6 18h10', 4) +
      cortes([[34, 82, 60, 88], [110, 82, 84, 88]], 6, T) + `</g>`),

    cordel: () => g(linha('M-20 78Q100 116 220 78', 5) +
      [[22, 98, VM, -5], [82, 106, BR, 2], [142, 98, AM, 6]].map(([x, y, c, r], i) => `<g transform="rotate(${r} ${x + 25} ${y})">` + p(`M${x} ${y}h52v96h-52z`, c) + linha(`M${x + 9} ${y + 16}h34M${x + 14} ${y + 26}h24`, 4) +
        [raios(x + 26, y + 62, 9, 21, 14, 6, T) + `<circle cx="${x + 26}" cy="${y + 62}" r="6" fill="${T}" stroke="none"/>`,
          p(`M${x + 21} ${y + 86}V${y + 46}q5-8 10 0v40z`, T) + linha(`M${x + 13} ${y + 56}v10h26v-14`, 5),
          p(`M${x + 8} ${y + 72}q10-26 22-14l10-8-2 14 6 6-10 2-10 14-8-10z`, T)][i] + p(`M${x + 21} ${y - 13}h10v20h-10z`, '#a5562a', 'stroke-width="3"') + `</g>`).join('') +
      p('M30 236q34-14 70 4 36-18 70-4v58q-36-14-70 4-34-18-70-4z', BR) + linha('M100 240v58', 4) + serie(3, i => linha(`M44 ${250 + i * 12}q22-6 44 4M112 ${254 + i * 12}q22-10 44-4`, 3))),

    camera: () => g(p('M96 214L44 312h14l46-84 46 84h14l-52-98z', T) + p('M96 214h16v100H96z', T) +
      p('M36 126h112v90H36z', VM) + p('M148 152l38-20v78l-38-20z', T) +
      `<circle cx="66" cy="92" r="34" fill="${BR}"/><circle cx="126" cy="98" r="28" fill="${BR}"/>` +
      raios(66, 92, 10, 28, 12, 7, T) + raios(126, 98, 8, 22, 12, 6, T) +
      `<circle cx="92" cy="171" r="26" fill="${AM}"/><circle cx="92" cy="171" r="12" fill="${T}"/>` + cortes([[44, 138, 60, 138], [44, 148, 56, 148], [44, 204, 60, 204]], 5, T)),

    pintura: () => g(p('M48 312L92 60h16l44 252h-16L100 92 64 312z', '#a5562a') + p('M18 92h164v148H18z', BR) + p('M28 102h144v128H28z', AZ) +
      p('M28 198q36-40 72-10 36-32 72 4v38H28z', VD) + `<circle cx="128" cy="138" r="17" fill="${AM}"/>` + raios(128, 138, 20, 34, 16, 6, T) +
      p('M66 230v-74q8-12 16 0v74z', T) + linha('M54 170v20h40v-32', 9) + p('M30 240h140v12H30z', '#a5562a') +
      `<g transform="rotate(32 168 250)">` + p('M162 226h12v70h-12z', AM) + p('M158 204q10-34 20 0v24h-20z', VM) + `</g>`),

    casarao: () => g(p('M20 150h160v166H20z', AM) + p('M20 150q0-30 24-30 4-34 34-34 4-26 22-26t22 26q30 0 34 34 24 0 24 30z', BR) +
      `<circle cx="100" cy="116" r="14" fill="${VM}"/>` + p('M12 146h176v14H12z', T) +
      p('M82 316v-70q18-26 36 0v70z', VD) + p('M34 270v-44q14-20 28 0v44zM138 270v-44q14-20 28 0v44z', VD) +
      linha('M100 240v72M48 222v44M152 222v44', 4) + p('M30 270h36v8H30zM134 270h36v8h-36z', T) +
      serie(9, i => corte(32 + i * 17, 172, 32 + i * 17, 194, 6, VM)) + p('M94 60h12V34H94z', T) + linha('M84 44h32', 7)),

    microfone: () => g(raios(100, 108, 60, 96, 22, 11, VM) + p('M94 160h12v140H94z', T) + p('M58 300q42-18 84 0v16H58z', T) +
      p('M64 92q0-44 36-44t36 44v32q0 40-36 40t-36-40z', BR) + linha('M66 86h68M66 104h68M66 122h68M82 52v108M100 48v114M118 52v108', 4) + p('M60 128h80v14H60z', VM)),
    chapeu: () => g(p('M6 200q94-130 188 0-94 34-188 0z', '#a5562a') + p('M46 168q54-116 108 0', '#a5562a') + linha('M20 198q80 24 160 0', 5, AM) +
      `<path d="M100 104l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="${AM}"/>` + serie(5, i => corte(36 + i * 32, 206, 36 + i * 32, 192, 6, T)))
  };

  const DA_CATEGORIA = { 'Música': 'violeiro', 'Artesanato': 'ceramista', 'Dança': 'dancarina', 'Teatro': 'mascaras', 'Literatura': 'cordel', 'Audiovisual': 'camera', 'Artes visuais': 'pintura', 'Cultura popular': 'boi', 'Patrimônio cultural': 'casarao', 'Produção cultural': 'microfone', 'Outros': 'chapeu' };
  const FUNDOS = { amarelo: AM, vermelho: '#ef6a4f', verde: '#58b893', azul: AZ, branco: '#f1eee9' };

  const bandeirinhas = (y, larg = 400) => {
    const n = Math.round(larg / 34), cores = [VM, BR, VD, T];
    return `<g stroke="none">` + serie(n, i => { const x = i * larg / n + 4, dy = Math.sin(i / n * Math.PI) * 16; return `<path d="M${x} ${y + dy}h24v32l-12-10-12 10z" fill="${cores[i % 4]}"/>`; }) + `</g>` + `<path d="M0 ${y - 1}Q${larg / 2} ${y + 32} ${larg} ${y - 1}" fill="none" stroke="${T}" stroke-width="3"/>`;
  };
  const chao = (y, larg, alt, cor = T, risco = AM) => `<path d="M0 ${y}q${larg / 4}-16 ${larg / 2}-2t${larg / 2}-2V${alt}H0z" fill="${cor}"/>` +
    serie(Math.round(larg / 26), i => corte(i * 26 + (i % 3) * 5, y + 14 + (i % 4) * 9, i * 26 + 28, y + 12 + (i % 4) * 9, 4, risco));

  // Cena quadrada para publicações e cartões.
  const cena = (nome, cor = 'amarelo', { festa = true, rotulo = '' } = {}) => {
    const f = FUNDOS[cor] || AM, corpo = (fig[nome] || fig.chapeu)();
    const raiosFundo = raios(200, 210, 150, 330, 44, 9, BR);
    return `<svg class="cena" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" ${rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"'}><rect width="400" height="400" fill="${f}"/><g opacity=".5">${raiosFundo}</g>${festa ? bandeirinhas(14) : ''}${chao(352, 400, 400, T, f)}<g transform="translate(88 42) scale(1.12)">${corpo}</g></svg>`;
  };
  const figura = (nome, classe = '') => `<svg class="${classe}" viewBox="0 0 200 320" aria-hidden="true">${(fig[nome] || fig.chapeu)()}</svg>`;

  // Retrato dos artistas de exemplo.
  const retrato = ({ pele = 1, cabelo = 'curto', fundo = 'amarelo', roupa = VM, oculos, barba } = {}) => {
    const c = PELES[pele], cab = {
      curto: ['', p('M62 78q-6-50 38-50t38 50q-10-22-26-24-28 0-50 24z', T)],
      longo: [p('M56 84q-6-62 44-62t44 62v66H56z', T), p('M66 76q4-34 34-36 30 2 34 36-18-20-34-24-16 4-34 24z', T)],
      crespo: [`<circle cx="100" cy="66" r="52" fill="${T}"/>` + raios(100, 66, 48, 60, 30, 10, T), p('M68 72q6-26 32-26t32 26q-32-16-64 0z', T)],
      coque: [`<circle cx="100" cy="22" r="19" fill="${T}"/>`, p('M62 82q-4-52 38-52t38 52q-12-28-38-30-26 2-38 30z', T)],
      lenco: ['', p('M60 80q-6-56 40-56t40 56q-40-32-80 0z', VM) + `<g fill="${BR}" stroke="none"><circle cx="84" cy="44" r="4"/><circle cx="106" cy="38" r="4"/><circle cx="122" cy="54" r="4"/></g>`],
      couro: ['', p('M36 64q64-66 128 0-64 14-128 0z', '#a5562a') + p('M62 42q38-48 76 0', '#a5562a') + linha('M48 62q52 9 104 0', 3, AM)],
      palha: ['', p('M30 66q70-26 140 0-70 18-140 0z', AM) + p('M66 58q0-40 34-40t34 40q-34-10-68 0z', AM) + linha('M67 54q33-9 66 0', 6, VM)],
      grisalho: ['', p('M62 78q-6-50 38-50t38 50q-10-22-26-24-28 0-50 24z', '#d9d5cf') + cortes([[80, 40, 72, 60], [100, 34, 96, 50], [120, 40, 126, 60]], 4, T)]
    }[cabelo];
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="${FUNDOS[fundo] || AM}"/><g opacity=".6">${raios(100, 90, 60, 150, 32, 8, BR)}</g>` +
      g(cab[0] + p('M20 204q6-54 60-60h40q54 6 60 60z', roupa) + cortes([[44, 176, 40, 200], [62, 164, 60, 200], [138, 164, 140, 200], [156, 176, 160, 200]], 6, T) +
        p('M84 118h32v28q-16 16-32 0z', c) + p('M64 66q-6 46 36 70 42-24 36-70-36-26-72 0z', c) +
        (barba ? p('M66 98q34 8 68 0-6 30-34 42-28-12-34-42z', barba === 'branca' ? '#e9e5df' : T) + linha('M90 112q10 5 20 0', 4, barba === 'branca' ? T : BR) : linha('M88 114q12 9 24 0', 4)) +
        olho(84, 84) + olho(116, 84) + linha('M76 73q8-5 15 0M109 73q8-5 15 0', 4) + linha('M100 82l-6 17h8', 3.5) +
        (oculos ? `<g fill="none" stroke-width="4"><circle cx="83" cy="84" r="13"/><circle cx="117" cy="84" r="13"/><path d="M96 84h8"/></g>` : '') + cab[1]) + `</svg>`;
  };

  // Marca do site: sol em bloco de madeira.
  const marca = () => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="9" fill="${T}"/>${raios(24, 24, 11, 21, 18, 4.500, AM)}<circle cx="24" cy="24" r="9" fill="${VM}"/></svg>`;

  // Cena da feira na página inicial. As figuras são botões.
  const feira = () => {
    const el = (nome, x, y, e, titulo) => `<g class="fig" ${titulo ? `data-a="figura" data-fig="${nome}" tabindex="0" role="button" aria-label="${titulo}"` : ''} transform="translate(${x} ${y}) scale(${e})"><g class="mexe">${titulo ? '<rect width="200" height="320" fill="transparent"/>' : ''}${fig[nome]()}</g></g>`;
    return `<svg class="feira" viewBox="0 0 1200 470" preserveAspectRatio="xMidYMax slice">` +
      `<path d="M0 330Q170 220 330 300T640 270 940 290 1200 240V470H0z" fill="#f08a2c"/>` + serie(20, i => corte(20 + i * 60, 330 + (i % 3) * 12, 62 + i * 60, 322 + (i % 3) * 12, 5, AM)) +
      chao(414, 1200, 470, T, '#f08a2c') +
      el('mandacaru', 20, 122, .95) + el('casarao', 178, 148, .86, 'Patrimônio cultural') + el('violeiro', 372, 112, .98, 'Música') + el('dancarina', 560, 100, 1.02, 'Dança') + el('boi', 766, 116, .98, 'Cultura popular') + el('ceramista', 950, 118, .96, 'Artesanato') + el('mandacaru', 1096, 200, .7) + `</svg>`;
  };
  const sol = () => figura('sol', 'sol');
  return { cena, figura, retrato, marca, feira, sol, DA_CATEGORIA, FUNDOS, raios: (n = 40) => `<svg class="raios" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${raios(200, 200, 40, 300, n, 14, '#fff')}</svg>`, nomes: Object.keys(fig) };
})();
