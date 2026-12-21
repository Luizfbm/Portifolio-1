import { useEffect, useRef } from 'react';
import { LocaleSwitch } from '../../src/components/LocaleSwitch';
import { person } from '../../src/data/site';
import { useMediaQuery, useReducedMotion } from '../../src/lib/motion';
import {
  AcoesHero,
  AcoesProduto,
  Capa,
  Cargo,
  Contatos,
  Curso,
  lerPosicao,
  NAV,
  naTrilha,
  Provas,
  Retrato,
  Rodape,
  useAoRolar,
  useConteudo,
  type RetratoRef
} from './comum';
import type { Luz } from './luz';
import './refletor.css';

const SECOES = ['topo', 'posicao', 'produto', 'experiencia', 'cases', 'toolbox', 'stack', 'formacao', 'contato'];

/** x, y, z da lâmpada, força, luz ambiente e o quanto ela pega na parede do fundo. */
const TRILHA = [
  [1.1, 0.7, 0.95, 1.75, 0.03, 0.5],
  [-1.6, 0.6, -0.95, 3.4, 0.022, 0.22],
  [0.75, 1.5, 0.75, 1.8, 0.03, 0.4],
  [-1.2, 0.4, 0.95, 1.6, 0.02, 0.45],
  [1.5, 0.5, -0.5, 1.7, 0.008, 0.1],
  [-0.8, 1.3, 0.95, 1.6, 0.025, 0.35],
  [1.4, 0.1, 0.25, 1.8, 0.015, 0.35],
  [0.9, 1.1, 0.7, 1.6, 0.03, 0.5],
  [0.2, 0.4, 1.5, 1.75, 0.12, 1]
];

const paraLuz = ([x, y, z, forca, ambiente]: number[]): Luz => ({ x, y, z, forca, ambiente });
const INICIAL = paraLuz(TRILHA[0]);

export function Refletor() {
  const { t, site, produto, ferramentas, cases, link } = useConteudo();
  const reduced = useReducedMotion();
  const estreito = useMediaQuery('(max-width: 900px)');
  const fino = useMediaQuery('(hover: hover) and (pointer: fine)');
  const retrato = useRef<RetratoRef>(null);
  const parede = useRef<HTMLDivElement>(null);
  const moldura = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0, ax: 0, ay: 0 });
  const ligada = useRef(0);

  const iluminar = () => {
    if (reduced) return;
    const p = lerPosicao(SECOES);
    const v = naTrilha(TRILHA, p);
    const m = mouse.current;
    v[0] += m.x * 0.55;
    v[1] -= m.y * 0.45;
    // No celular o texto passa por cima do rosto: a lâmpada baixa no miolo da página.
    if (estreito) v[3] *= 1 - 0.72 * Math.min(1, p, SECOES.length - 1 - p);
    v[3] *= ligada.current;
    v[4] *= ligada.current;
    retrato.current?.desenhar(paraLuz(v));
    // No celular o retrato começa abaixo do nome e sobe quando ele sai, para o Contato caber sob o rosto.
    if (moldura.current) moldura.current.style.transform = estreito ? `translate3d(0, ${-27 * Math.min(1, p)}vw, 0)` : '';
    if (parede.current) {
      parede.current.style.transform = `translate3d(${v[0] * 22}vmin, ${-v[1] * 18}vmin, 0)`;
      parede.current.style.opacity = String(v[5] * ligada.current);
    }
  };
  useAoRolar(iluminar);

  // A lâmpada acende uma vez, na chegada, e depois segue o mouse com um pouco de peso.
  const passo = useRef(iluminar);
  passo.current = iluminar;
  useEffect(() => {
    if (reduced) return;
    let quadro = 0;
    let inicio = 0;
    const tick = (agora: number) => {
      inicio ||= agora;
      const k = Math.min(1, (agora - inicio) / 900);
      ligada.current = 1 - (1 - k) ** 3;
      const m = mouse.current;
      m.x += (m.ax - m.x) * 0.12;
      m.y += (m.ay - m.y) * 0.12;
      passo.current();
      const andando = Math.abs(m.ax - m.x) + Math.abs(m.ay - m.y) > 0.002;
      quadro = k < 1 || andando ? requestAnimationFrame(tick) : 0;
    };
    quadro = requestAnimationFrame(tick);
    const onMove = (e: PointerEvent) => {
      mouse.current.ax = (e.clientX / innerWidth) * 2 - 1;
      mouse.current.ay = (e.clientY / innerHeight) * 2 - 1;
      quadro ||= requestAnimationFrame(tick);
    };
    if (fino) addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      removeEventListener('pointermove', onMove);
    };
  }, [reduced, fino]);

  return (
    <div className={`r${reduced ? ' r--parado' : ''}`}>
      <div className="r-parede" aria-hidden="true">
        <div ref={parede} />
      </div>
      <div className="r-retrato" ref={moldura}>
        <Retrato ref={retrato} luz={INICIAL} />
      </div>

      <header className="r-barra">
        <a href="#topo" className="r-barra__nome">
          {person.name}
        </a>
        <nav aria-label={t.navLabel}>
          {NAV.map((id) => (
            <a key={id} href={`#${id}`}>
              {t.nav[id]}
            </a>
          ))}
        </nav>
        <LocaleSwitch />
      </header>

      <main id="conteudo">
        <section id="topo" className="r-topo" aria-label={t.stageLabel}>
          <h1>
            {person.name.split(' ').map((parte) => (
              <span key={parte}>{parte} </span>
            ))}
          </h1>
          <div className="r-topo__base">
            <p className="r-topo__cargo">
              {site.heroProof.current}
              <span>{person.city}</span>
            </p>
            <Provas className="r-provas" />
            <AcoesHero />
          </div>
          {fino && !reduced ? <p className="r-dica meta">{t.lightHint}</p> : null}
        </section>

        <section id="posicao" className="r-col r-posicao" aria-label={t.positioningTitle}>
          <p className="r-posicao__frase">{site.positioning}</p>
          <p>{site.positioningNote}</p>
        </section>

        <section id="produto" className="r-col">
          <Titulo {...t.sections.produto} />
          <p className="r-status">{produto.status}</p>
          <h3 className="r-produto__nome">{produto.name}</h3>
          <p className="r-produto__promessa">{produto.promise}</p>
          <p>{produto.pitch}</p>
          <a className="r-foto" href={link(produto.path)}>
            <img src={produto.cover.src} alt={produto.cover.alt} loading="lazy" width={1800} height={1125} />
          </a>
          <AcoesProduto />
        </section>

        <section id="experiencia" className="r-col">
          <Titulo {...t.sections.experiencia} />
          <ol className="r-cargos">
            {site.roles.map((role) => (
              <li key={role.company}>
                <Cargo role={role} />
              </li>
            ))}
          </ol>
        </section>

        <section id="cases" className="r-cases">
          <div className="r-col">
            <Titulo {...t.sections.cases} />
          </div>
          <ul>
            {cases.map((item) => (
              <li key={item.slug}>
                <a href={link(`/cases/${item.slug}`)} aria-label={t.seeCaseNamed(item.name)}>
                  <div className="r-case__foto">
                    <Capa study={item} />
                  </div>
                  <div className="r-case__texto">
                    <h3>{item.name}</h3>
                    <p className="r-case__contexto">{item.challenge?.short ?? item.context}</p>
                    <p className="p-forte">{item.headline}</p>
                    <dl>
                      {item.readings.slice(0, 2).map((r) => (
                        <div key={r.label}>
                          <dt>{r.label}</dt>
                          <dd>{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <span className="p-link">{t.seeCase}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="toolbox" className="r-col">
          <Titulo {...t.sections.toolbox} />
          <ul className="r-tools">
            {ferramentas.map((tool) => (
              <li key={tool.slug}>
                <a href={link(`/toolbox/${tool.slug}`)}>
                  <h3>{tool.name}</h3>
                  <p>{tool.pitch}</p>
                  <span className="p-link">{t.toolbox.open}</span>
                </a>
              </li>
            ))}
            <li className="r-tools__breve">{t.toolbox.soon}</li>
          </ul>
        </section>

        <section id="stack" className="r-col">
          <Titulo {...t.sections.stack} />
          <dl className="r-stack">
            {site.stackGroups.map((g) => (
              <div key={g.label}>
                <dt>{g.label}</dt>
                <dd>{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="formacao" className="r-col">
          <Titulo {...t.sections.formacao} />
          {site.education.map((entry) => (
            <article key={entry.school} className="r-curso">
              <Curso entry={entry} />
            </article>
          ))}
        </section>

        <section id="contato" className="r-contato">
          <Titulo {...t.sections.contato} />
          <Contatos className="r-contatos" />
          <Rodape />
        </section>
      </main>
    </div>
  );
}

function Titulo({ title, aside }: { title: string; aside?: string }) {
  return (
    <header className="r-titulo">
      <h2>{title}</h2>
      {aside ? <p>{aside}</p> : null}
    </header>
  );
}
