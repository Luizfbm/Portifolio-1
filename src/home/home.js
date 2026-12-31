import './home.css';
import * as THREE from 'three';
import { criarNucleo, progresso, amortece, clamp, lerp, suave, toque, calmo, ESTREITO, DEITADO } from './nucleo.js';
import { pessoa, site, casos, produto, ferramentas, esc, t, idioma, caminho } from './dados.js';
import { lista, foto, imagem, abre, ligaCasos } from './painel.js';
import { assinatura, ligaAssinatura } from './assinatura.js';
import { criaBlocos } from './blocos.js';
import { criaLetra } from './letra.js';
import { ambiente, TAMBOR_V, TAMBOR_F } from './metal.js';
import { pontos } from './formas.js';
import { criaFundo } from './fundo.js';
import { CASA, LETRA, SALAS } from './cores.js';
import { criaChuva } from './chuva.js';
import { canais } from './contatos.js';
import { preparaVideos } from './videos.js';

const retrato = () => `<figure class="retrato"><div data-gl="imagem"><img src="/assets/home/luiz.webp" alt="${esc(t.retrato)}"></div>${assinatura()}</figure>`;
// a separação de cor fica só na borda do tambor e no rastro do mouse, quase imperceptível
const FRAG_TAMBOR = TAMBOR_F.replace('* 0.026 * b', '* 0.003 * b').replace('0.016 * b', '0.002 * b').replace('uVel * 0.0003', 'uVel * 0.00006').replace('d * m * 0.035', 'd * m * 0.01').replace('smoothstep(0.34, 0.95, abs(vA))', 'smoothstep(0.26, 0.72, abs(vA))').replace('smoothstep(0.35, 1.15, abs(vA))', 'smoothstep(0.26, 0.8, abs(vA))')
  /* o three não converte a cor de vídeo em shader próprio: sem isto o preto vira cinza */
  .replace('uniform float uVel,', 'uniform float uVideo, uEntra, uVel,').replace('c /= w;', 'c /= w; if (uVideo > 0.5) c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));').replace('vec4(c, 1.0)', 'vec4(c, uEntra)');
const VERT_TAMBOR = TAMBOR_V.replace('uR * 0.09', 'uR * 0.058').replace('uR * 0.12', 'uR * 0.075').replace('uniform float uGiro', 'uniform float uSobe, uGiro').replace('sin(a) * uR', 'uSobe + sin(a) * uR');
const PASSO = 0.62; // ângulo entre um projeto e o próximo

const frases = site.positioning.match(/[^.]+\./g).map((s) => s.trim());
const html = () => `
<a class="pular" href="#conteudo">${esc(t.ui.skip)}</a>
<nav class="nav g" aria-label="${esc(t.ui.navLabel)}"><a href="#topo"><span class="varre varre--nav">Luiz Filipe Miranda</span></a><span></span><button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu" data-fecha="${t.ui.close}">Menu</button><div class="itens" id="menu"><a class="varre varre--nav" href="#experiencia">${t.ui.nav.experiencia}</a><a class="varre varre--nav" href="#cases">${t.ui.nav.cases}</a><a class="varre varre--nav" href="#stack">${t.ui.nav.stack}</a><a class="varre varre--nav" href="#contato">${t.ui.nav.contato}</a><a class="troca varre varre--nav" href="${idioma === 'pt' ? '/en' : '/'}" hreflang="${idioma === 'pt' ? 'en' : 'pt-BR'}" lang="${idioma === 'pt' ? 'en' : 'pt-BR'}" aria-label="${esc(t.ui.switchLabel)}">${idioma === 'pt' ? 'EN' : 'PT'}</a></div></nav><div class="trilha" aria-hidden="true"><i></i></div>
<main class="pagina" id="conteudo">
<section class="abertura" id="topo"><div class="g abre-topo"><p>${esc(t.cargo(pessoa.city))}</p>${site.heroProof.metrics.map((m) => `<p><strong>${esc(m.value)}</strong>${esc(m.label)}</p>`).join('')}</div>
 <div class="g abre-pe"><h1 data-gl="texto">${esc(t.titulo)}</h1><p class="cargo-pe">${esc(t.cargo(pessoa.city))}</p><a class="cv varre" href="${site.cv}" target="_blank" rel="noopener"><span>${t.cv}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 9.5l7-7M4 2.5h5.5V8"/></svg></a></div></section>
<section class="quem g" id="quem">${retrato()}<div class="fala"><p class="pauta" data-rolo>${esc(frases[0])}</p><p class="pauta apagado" data-rolo>${esc(frases[1])} ${t.trajetoria}</p></div></section>
<section class="exp" id="experiencia"><h2 data-gl="texto">${t.ui.sections.experiencia.title}</h2>${site.roles.map((r, i) => `<article class="cargo g" data-forma="${['servidor', 'celular', 'banco'][i]}"><div class="lado"><h3 class="cia">${esc(r.company.replace(' (Sistemas Online)', ''))}</h3><p class="fn">${esc(r.title)}</p><p>${esc(r.period)}</p></div><div class="feitos"><p class="pauta media apagado" data-rolo>${esc(r.summary)}</p><ul class="feitos-itens" id="feitos-${i}">${r.bullets.map((b, j) => `<li class="pauta media${r.fortes.includes(j) ? '' : ' extra'}" data-rolo>${esc(b)}</li>`).join('')}</ul><button class="mais aperta" type="button" aria-expanded="false" aria-controls="feitos-${i}" aria-label="${t.mais} (${r.bullets.length - r.fortes.length}): ${esc(r.company)}"><span>${t.mais} (${r.bullets.length - r.fortes.length})</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8"/><path class="em-pe" d="M6 2v8"/></svg></button>${lista(r.stack, 'pecas')}</div></article>`).join('')}</section>
<section class="prod" id="produto"><h2 data-gl="texto">${t.fixa}</h2><div class="g">${foto(produto.cover.src, produto.cover.alt, 'class="larga" tabindex="0"')}</div>
 <div class="g fixa-pe"><p class="promessa">${esc(produto.promise)}</p><div><p class="pauta media" data-rolo>${esc(produto.pitch)}</p><div class="botoes"><button class="bt cheio aperta" ${abre('fixa')}>${t.ui.product.howBuilt}</button><a class="bt aperta" href="${caminho(produto.path)}">${t.ui.product.seePage}</a><a class="bt aperta" href="${produto.cta.href}">${esc(produto.cta.label)}</a></div></div></div></section>
<section class="tambor" id="cases"><div class="tambor-fixo">${casos.map((c) => `<div class="so-celular">${c.video ? `<video class="rolo-video" poster="${c.video.poster}" data-src="${c.video.src}" muted loop playsinline preload="none" aria-label="${esc(c.video.label)}"></video>` : foto(imagem(c), c.screens[0].alt)}</div><article class="ficha g"><h3>${esc(c.name)}</h3><div class="diz"><p>${esc(c.headline)}</p><p class="cor2">${c.stack.slice(0, 5).map(esc).join(', ')}</p></div><button class="bt cheio aperta" ${abre(c.slug)}>${t.porDentro}</button></article>`).join('')}</div></section>
<section class="tunel" id="stack"><div class="tunel-fixo"><h2>${t.stack}</h2></div></section>
<div class="g grupos">${site.stackGroups.map((g) => `<div data-rolo><h3>${esc(g.label)}</h3><p>${g.items.map(esc).join(', ')}</p></div>`).join('')}</div>
<section class="ofic" id="toolbox"><h2 data-gl="texto">${t.ferramentas}</h2><div class="g itens2">${ferramentas.map((f) => `<article data-rolo><h3>${esc(f.name)}</h3><p>${esc(f.pitch)}</p><a href="${caminho(`/toolbox/${f.slug}`)}"><span class="varre">${t.instalar}</span></a></article>`).join('')}</div></section>
<section class="escolas" id="formacao" data-forma="capelo"><h2 data-gl="texto">${t.ui.sections.formacao.title}</h2>${site.education.map((e) => `<article class="escola g"><div data-rolo><h3>${esc(e.school)}</h3><p>${esc(e.course)}</p><p>${esc(e.period)}</p></div><div data-rolo><p>${esc(e.program)}</p>${e.project ? `<h4>${esc(e.project.name)}</h4><p>${esc(e.project.body)}</p>` : ''}</div><div data-rolo>${lista(e.topics)}</div></article>`).join('')}</section>
<section class="contato" id="contato"><div class="g"><span></span><span></span><p>${esc(site.positioningNote)}</p></div><div class="g abre-pe"><h2 data-gl="texto">${t.conversar}</h2></div>${canais()}</section>
</main>`;

function placa(s) { const cv = document.createElement('canvas'), x = cv.getContext('2d'), f = '600 92px "Archivo Variable"'; x.font = f; cv.width = Math.ceil(x.measureText(s).width) + 20; cv.height = 124; x.font = f; x.fillStyle = '#d9d8d2'; x.textBaseline = 'middle'; x.fillText(s, 10, 66); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { t, r: cv.width / cv.height }; }


async function monta() {
  const cor = LETRA, casa = CASA;
  document.body.insertAdjacentHTML('afterbegin', html());
  const n = criarNucleo({ fundo: '#0d0e10', tinta: '#ecebe6', raio: 0.58, aberra: 0.12, aberraTexto: 0, aberraRastro: 0.22, escuro: 0.35, cinza: 0.85, canto: 0, onda: 0.22, dobra: 0.24, dobraTexto: 0.08, alfa: true, grade: { linha: (V) => V.h / 3, topo: (V) => V.h / 3, forca: 0.05, cruz: 0.2, puxa: 9, dobra: 0.03 } });
  const { est, V, cena, renderer } = n, $ = (s) => document.querySelector(s), tambor = $('.tambor'), fichas = [...document.querySelectorAll('.ficha')], tunel = $('.tunel'), contato = $('.contato'), marca = $('.trilha i'), tit = tunel.querySelector('h2'), exp = $('.exp'), cargos = [...document.querySelectorAll('.cargo')], escolas = $('.escolas'), lados = [...document.querySelectorAll('.cargo .lado')], topoTexto = $('.abre-topo');
  let H = 1, Y = {}; n.ganchos.mede.push(() => { const y = (e) => { const b = e.getBoundingClientRect(); return { y: b.top + scrollY, h: b.height }; }; H = document.documentElement.scrollHeight - V.h; Y = { contato: y(contato), exp: y(exp), cargos: cargos.map(y), escolas: y(escolas), prod: y($('.prod')) };
    /* a letra mora no vão entre o texto de cima e o título, em qualquer tela */
    const vao = (s) => { const o = $(s).getBoundingClientRect().top, u = $(`${s} > .g`).lastElementChild, a = u.getClientRects().length ? u.getBoundingClientRect().bottom : o + 64 /* sem texto em cima, o vão começa embaixo do menu */, c = $(`${s} .abre-pe`).getBoundingClientRect().top; return { meio: (a + c) / 2 - o, alto: c - a }; }; Y.vaos = [vao('.abertura'), vao('.contato')]; });
  await document.fonts.load('600 92px "Archivo Variable"');

  if (renderer) {
    cena.environment = ambiente(renderer); cena.environmentIntensity = 0.95; renderer.toneMapping = THREE.NeutralToneMapping;
    /* hello world recebe quem chega; Luiz assina no fim */
    /* a assinatura e os adesivos só aparecem no fim: ficam para depois que a abertura está pronta, ou assim que a pessoa rolar */
    const depois = new Promise((ok) => { setTimeout(ok, 3500); addEventListener('scroll', ok, { once: true, passive: true }); });
    const saudacao = criaLetra('hello'), rubrica = criaLetra('luiz', depois); cena.add(saudacao.grupo, rubrica.grupo);
    cena.add(new THREE.HemisphereLight(cor.ceu, cor.chao, 0.85)); const sol = new THREE.DirectionalLight('#ffffff', 1.9); sol.position.set(-0.6, 0.9, 0.9); cena.add(sol);
    const contra = new THREE.DirectionalLight(cor.realce, 1.1); contra.position.set(0.8, -0.2, -0.4); cena.add(contra); const luz = new THREE.PointLight(cor.realce, 0, 0, 0); cena.add(luz);
    const fundo = criaFundo(cena, casa), videos = preparaVideos(casos);
    const formas = Object.fromEntries(['seta', 'servidor', 'celular', 'banco', 'capelo'].map((k) => [k, pontos(k)]));
    const N = Math.max(...Object.values(formas).map((f) => f.length)), B = criaBlocos(N, { tinta: cor.bloco, cor: cor.realce, redondo: true }); cena.add(B.malha);
    B.lista.forEach((q) => { q.x = (Math.random() - 0.5) * V.w * 1.4; q.y = (Math.random() - 0.5) * V.h * 1.4; q.z = -300 * Math.random(); q.chega = true; });
    const carrega = new THREE.TextureLoader(), paineis = casos.map((c, i) => { const U = { uSobe: { value: 0 }, uGiro: { value: 2 }, uR: { value: 600 }, uTam: { value: new THREE.Vector2(900, 560) }, uMapa: { value: null }, uVideo: { value: 0 }, uEntra: { value: 1 }, uVel: { value: 0 }, uForca: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 48), new THREE.ShaderMaterial({ vertexShader: VERT_TAMBOR, fragmentShader: FRAG_TAMBOR, uniforms: U, side: 2, transparent: true })); m.frustumCulled = false; m.visible = false; cena.add(m); return { m, U, i }; });
    /* o "ver mais" empurra a página: a peça de um emprego mais abaixo desce junto, sem atravessar o texto */
    let empurrao = 0, daVez = -1; exp.addEventListener('empurra', (e) => { if (daVez > cargos.indexOf(e.target)) empurrao += e.detail; });
    const raiz = document.documentElement; let yAntes = scrollY, carregou = false, corre = 0, pulo = null, perto = false, modo = '', desde = -9;
    const tun = new THREE.Group(); cena.add(tun); tun.visible = false;
    const placas = site.stackGroups.flatMap((g) => g.items).map((s, i, a) => { const { t, r } = placa(s), m = new THREE.Mesh(new THREE.PlaneGeometry(r * 58, 58), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 4; tun.add(m); return { m, a: i * 2.399, r: 300 + (i % 4) * 60, z: i * (4800 / a.length) }; });
    /* no celular a forma ocupa a mesma altura em todas as seções e vira conforme a pessoa rola */
    const tamanho = Object.fromEntries(Object.entries(formas).map(([k, f]) => [k, Math.max(...f.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1]))))])), vira = (oy) => { if (!calmo) rot.y -= clamp(oy / V.h, -0.7, 0.7) * 1.5; };
    const rot = new THREE.Euler(), v3 = new THREE.Vector3(), rnd = B.lista.map(() => ({ a: Math.random() * 6.283, r: 260 + Math.random() * 620, z: Math.random() * 4200, t: 8 + Math.random() * 20 }));

    // vale o lugar de descanso do bloco: ele foge do mouse antes do clique chegar
    const noBloco = (x, y) => B.lista.some((q) => q.ts > 1 && Math.abs(q.tx - x) < 26 && Math.abs(q.ty - y) < 26);
    n.chuva = criaChuva(n, noBloco, depois);
    /* no celular a tela do projeto também abre o case */
    tambor.addEventListener('click', (e) => { if (!ESTREITO.matches || DEITADO.matches || e.target.closest('a,button')) return; const f = fichas.find((q) => +q.style.opacity > 0.5); if (f && e.clientY < f.getBoundingClientRect().top) f.querySelector('button').click(); });
    addEventListener('click', (e) => { if (e.target.closest('a,button,img,dialog')) return; const x = e.clientX - V.w / 2, y = V.h / 2 - e.clientY; if (noBloco(x, y)) pulo = { x, y }; });
    n.ganchos.quadro.push(({ y, t, dt, vel, ponteiro: p }) => {
      const mob = ESTREITO.matches, emPe = mob && !DEITADO.matches, ativo = p.dentro && !calmo;
      luz.position.set(p.sx, p.sy, 260); luz.intensity = amortece(luz.intensity, ativo ? 1.1 : 0, 5, dt);
      let naSala = 0, tom = casa;
      /* nome */
      const fim = Y.contato.y - y < V.h * 1.1, b = fim ? clamp((Y.contato.y - y) / V.h) : clamp(y / (V.h * 0.95)), g = suave(b), lado = fim ? -1 : 1, vaga = Y.vaos[fim ? 1 : 0], ny = V.h / 2 - vaga.meio + (fim ? Math.max(0, y - Y.contato.y) : 0) + (mob ? (fim ? -b * V.h : y) : lado * g * V.h * 0.95); /* no celular a letra sobe junto com a página, sem encostar no título */
      const ola = !fim, letra = ola ? saudacao : rubrica, nome = letra.grupo; (ola ? rubrica : saudacao).grupo.visible = false; nome.visible = b < 0.999;
      /* a palavra ocupa a largura da tela até onde o vão deixar */
      const duas = ola && emPe, caixa = letra.medida(duas); let larg = 0, alt = 0;
      if (nome.visible && caixa) { const k = Math.min((ola ? Math.min(V.w * (mob ? 0.86 : 0.8), V.h * 1.7) : Math.min(V.w * (mob ? 0.84 : 0.56), V.h * 1.2)) / caixa.w, vaga.alto * (mob ? 0.8 : ola ? 0.66 : 0.9) / caixa.h); larg = caixa.w * k; alt = caixa.h * k; letra.anda(est, { x: 0, y: ny, pilha: duas, escala: k * (mob ? 1 : 1 + g * 0.2), tomba: -lado * g * (mob ? 0.35 : 0.9), ativo }); }

      /* o cetim só existe na abertura e no contato; no meio da página é preto e quieto */
      const cetim = suave(clamp(1 - (fim ? Y.contato.y - y : y) / (V.h * 0.85))); 
      /* tambor */
      const pt = progresso(tambor, est), topo = tambor._cx.y - y, resto = topo + tambor._cx.h, lista = DEITADO.matches, dentro = !lista && topo < V.h && resto > 0, tm = mob ? Math.min(V.w - est.m * 2, V.h * 0.62) : Math.min(est.col * 2 - 28, V.h * 0.94), R = mob ? Math.max(V.h * 0.62, tm * 1.3) : V.h * 1.25, sobe = mob ? V.h * 0.1 : 0;
      const patamar = (q) => { const i = Math.floor(q), f = q - i; return i + suave(clamp((f - 0.22) / 0.56)); }, giro = topo > 0 ? -(topo / V.h) * 1.7 : resto < V.h ? casos.length - 1 + (V.h - resto) / V.h * 1.7 : patamar(pt * (casos.length - 1));
      if (!lista) {
        if (topo < V.h * 2.5 && !carregou) { carregou = true; paineis.forEach((q) => carrega.load(imagem(casos[q.i]), (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; q.U.uMapa.value = tx; })); }
        paineis.forEach((q) => { const a = (giro - q.i) * PASSO; q.m.visible = dentro && Math.abs(a) < 0.95 && !!q.U.uMapa.value; videos.quadro(q, Math.abs(a) < 0.34 && q.m.visible, Math.abs(a) < 0.8 && topo < V.h * 1.5 && resto > 0); if (!q.m.visible) return; q.U.uSobe.value = sobe; q.U.uEntra.value = mob ? clamp((V.h * 0.72 - topo) / (V.h * 0.3)) : 1; q.U.uGiro.value = a + 0.064; q.U.uR.value = R; q.U.uTam.value.set(tm, tm * 0.625); q.U.uVel.value = vel; q.U.uForca.value = amortece(q.U.uForca.value, Math.abs(a) < 0.4 && ativo ? 1 : 0, 6, dt); q.U.uMouse.value.set(p.sx / tm + 0.5, (p.sy - sobe - R * 0.122) / (tm * 0.625) + 0.5); });
        naSala = dentro ? suave(clamp(Math.min(1 - topo / (V.h * 0.55), (resto - V.h * 0.75) / (V.h * 0.25)))) : 0; tom = SALAS[casos[Math.round(clamp(giro, 0, casos.length - 1))].slug];
        fichas.forEach((f, i) => { const d = Math.abs(giro - i), o = dentro ? clamp((0.36 - d) / 0.14) : 0; if (f._o === o) return; f._o = o; f.style.opacity = o; f.style.visibility = o > 0.02 ? 'visible' : 'hidden'; f.style.transform = `translate3d(0,${((i - giro) * 90).toFixed(1)}px,0)`; });
      }
      const claro = Math.max(cetim, naSala * 0.92); fundo.anda(est, claro, ativo, naSala > cetim ? tom : casa); /* no celular quase tudo passa por baixo do menu: o fundo dele só abre no começo da página e no contato já parado */
      const veu = !mob ? 1 - claro : fim ? clamp((Math.min(Y.contato.y, H) - y) / 70) : Math.max(1 - claro, naSala * 0.94, clamp((y - 50) / 130) * 0.94);
      if (raiz._ct !== veu) { raiz._ct = veu; raiz.style.setProperty('--veu', veu.toFixed(3)); }
      /* no celular o texto do topo sai antes de passar por baixo do menu */
      if (mob) { const o = clamp(1 - (y - 4) / 40); if (topoTexto._o !== o) { topoTexto._o = o; topoTexto.style.opacity = o; } }
      if (ola && y > V.h * 2) rubrica.apaga();
      /* túnel */
      progresso(tunel, est); const tt = (y - tunel._cx.y + V.h) / (tunel._cx.h + V.h), noTunel = tt > 0.02 && tt < 0.98; tun.visible = noTunel;
      const ot = suave(clamp(Math.min((tt - (ESTREITO.matches ? 0.15 : 0.11)) / 0.1, ((ESTREITO.matches ? 0.74 : 0.92) - tt) / (ESTREITO.matches ? 0.08 : 0.12))));
      /* nada do túnel aparece por cima do último projeto: só abaixo da borda dele */
      const lente = V.h / 2 / Math.tan(n.camera.fov * Math.PI / 360), abaixo = (py) => clamp((V.h / 2 - py - resto - 6) / 50);
      if (noTunel) { const f = suave(clamp(Math.min((tt - 0.03) / 0.14, ((mob ? 0.76 : 0.96) - tt) / (mob ? 0.12 : 0.18)))); corre += calmo ? 0 : 230 * dt + Math.abs(vel) * 8; tun.position.set(-p.sx * 0.05, -p.sy * 0.05, 0); placas.forEach((q) => { const z = ((q.z + corre * 0.55 + tt * 5200) % 4800) - 4000; q.m.position.set(Math.cos(q.a) * q.r * 1.5, Math.sin(q.a) * q.r * 0.85, z); q.m.material.opacity = f * clamp((z + 4000) / 1400) * clamp((760 - z) / 260) * abaixo(q.m.position.y * lente / Math.max(1, lente - z));
        /* na tela estreita a palavra apaga quando cruza o título, senão ninguém lê nenhum dos dois */
        if (mob) { const k = lente / Math.max(1, lente - z), r = tit.getBoundingClientRect(); q.m.material.opacity *= lerp(1, 0.1 + 0.9 * clamp((Math.abs(q.m.position.y * k - (V.h / 2 - r.top - r.height / 2)) - r.height / 2 - 29 * k) / 40), ot); } }); }
      if (tit._o !== ot) { tit._o = ot; tit.style.opacity = ot; tit.style.transform = `scale(${lerp(0.9, 1, ot)})`; }

      /* blocos: a seta que aponta para o hello world, uma forma por emprego, engrenagens do tambor, poeira do túnel */
      let m = 'solto', k = -1; const meio = y + V.h * (mob ? 0.82 : 0.5); /* no celular a forma já chega montada, em vez de se montar em cima do texto */
      if (nome.visible && b < 0.6) m = !fim && saudacao.escrita() ? 'seta' : 'solto'; /* primeiro a palavra, depois quem aponta para ela */ else if (dentro && topo < V.h * 0.22 && resto > V.h * (mob ? 0.8 : 0.97)) m = 'tambor'; else if (tt > 0.12 && tt < (mob ? 0.74 : 0.9)) m = 'tunel'; else { if (mob) { /* troca quando a forma de trás já saiu da tela, ou no máximo quando a próxima chega ao meio */
        Y.cargos.forEach((c, i) => { const antes = Y.cargos[i - 1]; if (y >= Math.min(c.y + 118 - V.h * 0.45, Math.max(c.y - V.h * 0.82, antes ? antes.y + 250 : -1e9))) k = i; }); const u = Y.cargos.at(-1); if (y > u.y + u.h) k = -1; }
        else k = Y.cargos.findIndex((c) => meio > c.y - V.h * 0.1 && meio < c.y + c.h); if (k >= 0) m = cargos[k].dataset.forma; else if (meio > Y.escolas.y - V.h * 0.1 && meio < Y.escolas.y + Y.escolas.h) m = 'capelo'; }
      if (m !== modo) { modo = m; desde = t; }
      const F = formas[m], cel = mob ? Math.min(V.w * 0.208, 100) / (F ? tamanho[m] : 10) : Math.min(est.col * 0.62 / 15, V.h * 0.021);
      let ox = 0, oy = 0, esc = cel; rot.set(0.2 + (calmo ? 0 : -p.sy / V.h * 0.4), -0.45 + (calmo ? 0 : p.sx / V.w * 0.8 ), 0);
      if (m === 'seta') { esc = mob ? 4.2 : clamp(V.h * 0.0085, 5, 10); ox = larg / 2 - esc * (mob ? 5 : 1); oy = ny - alt / 2 - esc * (mob ? 8 : 6.5); rot.set(calmo ? 0.15 : 0.15 - p.sy / V.h * 0.4, calmo ? 0.3 : 0.3 + p.sx / V.w * 0.6, 0); }
      else if (k >= 0) { const rl = lados[k].getBoundingClientRect(); ox = mob ? 0 : -V.w / 2 + est.m + est.col * 0.42; oy = mob ? V.h / 2 - (rl.top + 118) : V.h / 2 - (rl.bottom - V.h * 0.19); if (mob) vira(oy); }
      else if (m === 'capelo') { ox = mob ? 0 : V.w / 2 - est.m - est.col * 0.45; oy = V.h / 2 - (Y.escolas.y - y + (mob ? 118 : V.h * 0.13)); esc = cel * (mob ? 1 : 0.82); if (!mob) oy += V.h * 0.035; rot.x += 0.34; if (mob) vira(oy); }
      const desce = y - yAntes - empurrao, naMao = mob && (k >= 0 || m === 'capelo'); yAntes = y; empurrao = 0; daVez = m === 'capelo' ? cargos.length : k;
      B.lista.forEach((q, i) => {
        if (mob && !calmo) {
          /* a forma anda junto com a página, sem ficar para trás, e troca de lugar encolhida, sem atravessar o texto */
          if (q.dono === 'forma') q.y += desce;
          const dono = naMao ? 'forma' : m, lugar = naMao ? m : dono, junta = naMao || m === 'seta';
          if (q.lugar !== lugar && (junta || q.dono === 'forma')) { q.ts = 0; q.tx = q.x; q.ty = q.y; q.tz = q.z; if (q.s > 0.6 && Math.abs(q.y) < V.h * 0.55) return; q.s = 0; q.chega = junta; }
          q.lugar = lugar; q.dono = dono;
        }
        if (!calmo && t - desde < q.atraso * 0.3) return;
        if (F) { const f = F[i]; if (!f) { q.ts = 0; return; } v3.set(f[0], f[1], f[2]); v3.applyEuler(rot); q.tx = ox + v3.x * esc; q.ty = oy + v3.y * esc; q.tz = 60 + v3.z * esc; q.ts = lista && m !== 'seta' ? 0 : esc; q.tc = f[3]; if (q.chega) { q.chega = false; q.x = q.tx + (q.atraso - 0.5) * 60; q.y = q.ty + 30 * q.atraso; q.z = q.tz - 60; q.vx = q.vy = q.vz = 0; q.c = q.tc; } }
        else if (m === 'tambor') { const L = i % 2 ? 1 : -1, j = i >> 1, fila = j % 2, a = ((j >> 1) / 34) * 1.7 - 0.85, an = ((a + giro * PASSO + 8.5) % 1.7) - 0.85; if (j >= 68) { q.ts = 0; return; } q.tx = mob ? L * (V.w / 2 - 3) : L * (tm / 2 + 34 + fila * 19); q.ty = sobe + Math.sin(an) * R + R * 0.058; q.tz = R * (1 - Math.cos(an)) - R * 0.075; q.ts = mob ? (fila ? 0 : 11) : 17; q.tc = (j >> 1) % 7 === 0 ? 1 : 0; if (Math.abs(q.ty - q.y) > R * 0.9) { q.y = q.ty; q.z = q.tz; q.vy = q.vz = 0; } }
        else if (m === 'tunel') { const d = rnd[i], z = ((d.z + corre) % 4200) - 3300; q.tx = Math.cos(d.a) * d.r * 1.3; q.ty = Math.sin(d.a) * d.r; q.tz = z; q.ts = d.t * clamp((z + 3300) / 900) * abaixo(q.ty * lente / Math.max(1, lente - z)); q.tc = i % 9 === 0 ? 1 : 0; if (Math.abs(z - q.z) > 1500) { q.x = q.tx; q.y = q.ty; q.z = z; q.vx = q.vy = q.vz = 0; q.s = 0; } }
        else q.ts = 0;
      });
      if (pulo) { for (const q of B.lista) { if (q.ts < 1) continue; const dx = q.x - pulo.x, dy = q.y - pulo.y, d = Math.hypot(dx, dy) + 1, f = 1500 * Math.exp(-d / 420); q.vx += dx / d * f + (q.atraso - 0.5) * 500; q.vy += dy / d * f * 0.6 + 620 + q.atraso * 520; q.vz += 260 + q.atraso * 640; } pulo = null; }
      perto = ativo && !!F && noBloco(p.x, p.y);
      if (raiz._mao !== perto) { raiz._mao = perto; document.body.style.cursor = perto ? 'pointer' : ''; }
      v3.set(p.sx, p.sy, 0); B.anda(dt, { mouse: ativo ? v3 : null, raio: !mob ? 130 : m === 'seta' ? 46 : 84, forca: !mob ? 9000 : (m === 'seta' ? 3500 : 9000) * (1 - 0.85 * clamp(Math.abs(vel) / 5)), /* rolar por cima não desmonta; encostar e mexer, sim */ rigidez: m === 'tambor' || m === 'tunel' ? 160 : 58, atrito: m === 'tambor' || m === 'tunel' ? 16 : 9, girar: 0.02, base: F ? rot : null });
      letra.fotografa(renderer, cena, n.camera);
    });
  }
  n.ganchos.quadro.push(({ y }) => (marca.style.transform = `translate3d(0,${(clamp(y / H) * 130).toFixed(1)}px,0)`));
  await n.liga(); ligaAssinatura(); return n;
}

/** Menu de tela cheia no celular. Escape, um link ou o próprio botão fecham. */
function ligaMenu({ lenis }) {
  const b = document.querySelector('.abre-menu'), raiz = document.documentElement, pagina = document.querySelector('.pagina');
  const muda = (abre) => { raiz.classList.toggle('menu-aberto', abre); b.setAttribute('aria-expanded', abre); b.textContent = abre ? b.dataset.fecha : 'Menu'; pagina.inert = abre; if (abre) lenis.stop(); else lenis.start(); };
  b.addEventListener('click', () => muda(!raiz.classList.contains('menu-aberto')));
  /* na captura, para a página já estar solta quando a âncora rolar */
  document.querySelector('.itens').addEventListener('click', (e) => { if (e.target.closest('a') && raiz.classList.contains('menu-aberto')) muda(false); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && raiz.classList.contains('menu-aberto')) { muda(false); b.focus(); } });
  ESTREITO.addEventListener('change', (e) => { if (!e.matches && raiz.classList.contains('menu-aberto')) muda(false); });
}

/** No celular cada emprego mostra dois itens; o resto abre no "ver mais". No computador o CSS deixa tudo à vista. */
function ligaMais({ lenis }) {
  document.querySelectorAll('.mais').forEach((b) => {
    const itens = document.getElementById(b.getAttribute('aria-controls')), frase = b.querySelector('span'), fechado = frase.textContent, dono = b.closest('.cargo').querySelector('.cia').textContent;
    b.addEventListener('click', () => {
      const abre = b.getAttribute('aria-expanded') !== 'true', antes = b.getBoundingClientRect().top, cargo = b.closest('.cargo'), alto = cargo.offsetHeight;
      itens.classList.toggle('aberto', abre); b.setAttribute('aria-expanded', abre); frase.textContent = abre ? t.menos : fechado; b.setAttribute('aria-label', `${frase.textContent}: ${dono}`);
      cargo.dispatchEvent(new CustomEvent('empurra', { bubbles: true, detail: cargo.offsetHeight - alto }));
      /* ao fechar, o botão continua embaixo do dedo, em vez de a página pular para o próximo emprego */
      if (!abre) lenis.scrollTo(scrollY + b.getBoundingClientRect().top - antes, { immediate: true, force: true });
      else if (!calmo) itens.querySelectorAll('.extra').forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(10px)' }, {}], { duration: 260, delay: i * 45, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
    });
  });
}

/** Entrada da home. Fora dela (cases, Fixa, Toolbox) quem manda é o app em React; ir e voltar é navegação normal. */
export async function abreHome() {
  const aqui = location.pathname;
  history.scrollRestoration = 'manual'; if (document.referrer.startsWith(location.origin)) document.documentElement.classList.add('de-dentro'); document.title = t.ui.title; document.documentElement.lang = t.ui.htmlLang;
  const n = await monta(); ligaCasos(n); ligaMenu(n); ligaMais(n);
  const alvo = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (alvo) n.lenis.scrollTo(alvo, { immediate: true, force: true });
  /* o voltar do navegador pode trocar só o endereço, sem carregar a outra página */
  addEventListener('popstate', () => { if (location.pathname !== aqui) location.reload(); });
  if (import.meta.env.DEV) window.__home = n;
}
