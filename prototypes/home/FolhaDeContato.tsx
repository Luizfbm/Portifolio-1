import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { LightSwitch } from '../../src/components/LightSwitch';
import { LocaleSwitch } from '../../src/components/LocaleSwitch';
import { person } from '../../src/data/site';
import {
  AcoesHero,
  AcoesProduto,
  Capa,
  Cargo,
  Contatos,
  Curso,
  NAV,
  Provas,
  Retrato,
  Rodape,
  useConteudo
} from './comum';
import type { Luz } from './luz';
import './folha.css';

/** Cinco tomadas do mesmo retrato; só a lâmpada mudou de lugar entre elas. */
const TOMADAS: Luz[] = [
  { x: 0.9, y: 0.7, z: 1.1, forca: 1.7, ambiente: 0.04 },
  { x: -1.3, y: 0.5, z: 0.9, forca: 1.7, ambiente: 0.03 },
  { x: 1.4, y: 0.4, z: 0.3, forca: 1.9, ambiente: 0.03 },
  { x: 0.2, y: 1.8, z: 0.25, forca: 2.2, ambiente: 0.03 },
  { x: -1.6, y: 0.6, z: -0.95, forca: 3.6, ambiente: 0.02 }
];
const FINAL: Luz = { x: 0.9, y: 0.6, z: 1.1, forca: 1.7, ambiente: 0.05 };

export function FolhaDeContato() {
  const { t, site, produto, ferramentas, cases, link } = useConteudo();
  const [tomada, setTomada] = useState(0);
  const [atual, ...anteriores] = site.roles;

  return (
    <div className="f">
      <header className="f-barra">
        <a href="#topo" className="f-barra__nome">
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
        <LightSwitch />
      </header>

      <main id="conteudo">
        <Tira id="topo" n={1} rotulo={t.stageLabel}>
          <div className="f-q f-topo">
            <Retrato luz={TOMADAS[tomada]} />
            <div className="f-topo__texto">
              <h1>{person.name}</h1>
              <p className="f-topo__cargo">
                {site.heroProof.current}
                <span>{person.city}</span>
              </p>
              <Provas className="f-provas" />
              <AcoesHero />
            </div>
          </div>
          <div className="f-tomadas" role="group" aria-label={person.name}>
            {TOMADAS.map((luz, i) => (
              <button key={i} type="button" aria-pressed={i === tomada} aria-label={`${i + 1}/${TOMADAS.length}`} onClick={() => setTomada(i)}>
                <Retrato luz={luz} />
                {i === tomada ? <Lapis /> : null}
              </button>
            ))}
          </div>
        </Tira>

        <Tira id="posicao" n={2} rotulo={t.positioningTitle}>
          <div className="f-q f-q--claro f-posicao">
            <p className="f-posicao__frase">{site.positioning}</p>
            <p className="f-posicao__nota">{site.positioningNote}</p>
          </div>
        </Tira>

        <Tira id="produto" n={3} rotulo={t.sections.produto.title}>
          <div className="f-produto">
            <div className="f-q f-produto__texto">
              <h2>{t.sections.produto.title}</h2>
              <p>{t.sections.produto.aside}</p>
              <div className="f-produto__pe">
                <p className="meta">{produto.status}</p>
                <p>{produto.pitch}</p>
                <AcoesProduto />
              </div>
            </div>
            <a className="f-q f-produto__foto" href={link(produto.path)}>
              <img src={produto.cover.src} alt={produto.cover.alt} loading="lazy" width={1800} height={1125} />
              <h3>{produto.name}</h3>
              <p>{produto.promise}</p>
            </a>
          </div>
        </Tira>

        <Tira id="experiencia" n={4} rotulo={t.sections.experiencia.title}>
          <div className="f-exp">
            <article className="f-q f-q--claro f-exp__atual">
              <h2>{t.sections.experiencia.title}</h2>
              <p className="f-exp__nota">{t.sections.experiencia.aside}</p>
              <Cargo role={atual} />
            </article>
            {anteriores.map((role) => (
              <article key={role.company} className="f-q f-exp__antes">
                <Cargo role={role} />
              </article>
            ))}
          </div>
        </Tira>

        <Tira id="cases" n={5} rotulo={t.sections.cases.title}>
          <header className="f-cases__titulo">
            <h2>{t.sections.cases.title}</h2>
            <p>{t.sections.cases.aside}</p>
          </header>
          <ul className="f-cases">
            {cases.map((item) => (
              <li key={item.slug}>
                <a href={link(`/cases/${item.slug}`)} aria-label={t.seeCaseNamed(item.name)}>
                  <div className="f-case__foto">
                    <div className="f-q">
                      <Capa study={item} />
                    </div>
                    <Lapis />
                  </div>
                  <h3>{item.name}</h3>
                  <p className="f-case__contexto">{item.challenge?.short ?? item.context}</p>
                  <p>{item.headline}</p>
                  <span className="p-link">{t.seeCase}</span>
                </a>
              </li>
            ))}
          </ul>
        </Tira>

        <Tira id="toolbox" n={6} rotulo={t.sections.toolbox.title}>
          <div className="f-tools">
            <header className="f-tools__titulo">
              <h2>{t.sections.toolbox.title}</h2>
              <p>{t.sections.toolbox.aside}</p>
            </header>
            {ferramentas.map((tool, i) => (
              <a key={tool.slug} href={link(`/toolbox/${tool.slug}`)} className={`f-q f-tool${i % 2 ? '' : ' f-q--claro'}`}>
                <h3>{tool.name}</h3>
                <p>{tool.pitch}</p>
                <span className="p-link">{t.toolbox.open}</span>
              </a>
            ))}
            <div className="f-q f-tool f-tool--virgem">
              <p>{t.toolbox.soon}</p>
            </div>
          </div>
        </Tira>

        <Tira id="stack" n={7} rotulo={t.sections.stack.title}>
          <div className="f-stack">
            <header className="f-q f-stack__titulo">
              <h2>{t.sections.stack.title}</h2>
              <p>{t.sections.stack.aside}</p>
            </header>
            {site.stackGroups.map((g) => (
              <dl key={g.label} className="f-q">
                <dt>{g.label}</dt>
                {g.items.map((item) => (
                  <dd key={item}>{item}</dd>
                ))}
              </dl>
            ))}
          </div>
        </Tira>

        <Tira id="formacao" n={8} rotulo={t.sections.formacao.title}>
          <h2 className="f-formacao__titulo">{t.sections.formacao.title}</h2>
          <div className="f-formacao">
            {site.education.map((entry) => (
              <article key={entry.school} className="f-q f-q--claro">
                <Curso entry={entry} />
              </article>
            ))}
          </div>
        </Tira>

        <Tira id="contato" n={9} rotulo={t.sections.contato.title}>
          <div className="f-q f-contato">
            <Retrato luz={FINAL} />
            <div className="f-contato__texto">
              <h2>{t.sections.contato.title}</h2>
              <p>{t.sections.contato.aside}</p>
              <Contatos className="f-contatos" />
            </div>
          </div>
        </Tira>
      </main>
      <Rodape />
    </div>
  );
}

/** Uma tira do filme: perfurações nas bordas e o número do fotograma. */
function Tira({ id, n, rotulo, children }: { id: string; n: number; rotulo: string; children: ReactNode }) {
  return (
    <section id={id} className="f-tira" aria-label={rotulo}>
      <div className="f-furos" aria-hidden="true" />
      <div className="f-tira__borda" aria-hidden="true">
        <span>{n}</span>
        <span>{rotulo}</span>
        <span>{n}A</span>
      </div>
      <div className="f-tira__corpo">{children}</div>
      <div className="f-furos" aria-hidden="true" />
    </section>
  );
}

/** O círculo a lápis dermatográfico com que se marca a foto escolhida na folha. */
function Lapis() {
  const svg = useRef<SVGSVGElement>(null);
  const [[w, h], setTamanho] = useState([0, 0]);
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTamanho([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x = (k: number) => (k * w).toFixed(1);
  const y = (k: number) => (k * h).toFixed(1);
  const d =
    `M${x(0.16)} ${y(0.09)} C${x(0.42)} ${y(0.01)} ${x(0.83)} ${y(0)} ${x(0.95)} ${y(0.12)} ` +
    `S${x(0.985)} ${y(0.78)} ${x(0.9)} ${y(0.93)} S${x(0.2)} ${y(1.0)} ${x(0.07)} ${y(0.92)} ` +
    `S${x(0.005)} ${y(0.26)} ${x(0.09)} ${y(0.1)} S${x(0.3)} ${y(0.035)} ${x(0.4)} ${y(0.045)}`;
  return (
    <svg ref={svg} className="f-lapis" aria-hidden="true">
      {w ? <path d={d} pathLength={1} /> : null}
    </svg>
  );
}
