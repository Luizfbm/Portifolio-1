import { useEffect, useRef, useState } from 'react';
import { LocaleSwitch } from '../../src/components/LocaleSwitch';
import { person } from '../../src/data/site';
import { useReducedMotion } from '../../src/lib/motion';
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
  useConteudo
} from './comum';
import type { Luz } from './luz';
import './exposicao.css';

/** O cinza do fundo (0 a 255) em cada parada. O salto fica entre os cases e a Toolbox. */
const PARADAS: [string, number][] = [
  ['topo', 3],
  ['posicao', 7],
  ['produto', 14],
  ['experiencia', 23],
  ['caso-0', 32],
  ['caso-1', 42],
  ['caso-2', 53],
  ['caso-3', 65],
  ['caso-4', 78],
  ['toolbox', 176],
  ['stack', 201],
  ['formacao', 226],
  ['contato', 252]
];
const IDS = PARADAS.map(([id]) => id);
const CINZAS = PARADAS.map(([, cinza]) => [cinza]);

/** A régua usa o mesmo cinza da parada em que cada seção cai. */
const cinzaDe = (id: string) => PARADAS.find(([p]) => p === (id === 'cases' ? 'caso-2' : id))![1];
const REGUA = ['topo', ...NAV.slice(0, 5), 'formacao', 'contato'] as const;

const ESCURO: Luz = { x: 1.5, y: 0.6, z: -0.42, forca: 2.7, ambiente: 0.012 };
const CLARO: Luz = { x: 0.3, y: 0.5, z: 1.5, forca: 1.5, ambiente: 0.3 };

const luminancia = (cinza: number) => {
  const c = cinza / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** Branco ou preto, o que contrastar mais; o tom secundário só abre quando sobra contraste. */
function tintas(cinza: number) {
  const l = luminancia(cinza);
  const comBranco = 1.05 / (l + 0.05);
  const comPreto = (l + 0.05) / 0.05;
  const claro = comBranco >= comPreto;
  const folga = Math.min(1, Math.max(0, (Math.max(comBranco, comPreto) - 6) / 10));
  const tinta = claro ? 255 : 0;
  const mistura = (k: number) => Math.round(tinta + (cinza - tinta) * k * folga);
  return { claro, tinta, segunda: mistura(0.2), terceira: mistura(0.32) };
}

const rgb = (n: number) => `rgb(${n} ${n} ${n})`;

export function DoEscuroAoClaro() {
  const { t, site, produto, ferramentas, cases, link } = useConteudo();
  const reduced = useReducedMotion();
  const raiz = useRef<HTMLDivElement>(null);
  const ultimo = useRef(-1);
  const [secao, setSecao] = useState('topo');

  useAoRolar(() => {
    const p = lerPosicao(IDS);
    // Com menos movimento, o cinza troca por seção, sem degradê acompanhando a rolagem.
    const cinza = Math.round(naTrilha(CINZAS, reduced ? Math.round(p) : p)[0]);
    const id = IDS[Math.round(p)];
    setSecao(id.startsWith('caso') ? 'cases' : id === 'posicao' ? 'topo' : id);
    if (cinza === ultimo.current || !raiz.current) return;
    ultimo.current = cinza;
    const { claro, tinta, segunda, terceira } = tintas(cinza);
    const s = raiz.current.style;
    s.setProperty('--fundo', rgb(cinza));
    document.body.style.background = rgb(cinza);
    s.setProperty('--plane', rgb(cinza));
    s.setProperty('--ink', rgb(tinta));
    s.setProperty('--ink-2', rgb(segunda));
    s.setProperty('--ink-3', rgb(terceira));
    s.setProperty('--rule-strong', claro ? 'rgb(255 255 255 / 0.45)' : 'rgb(0 0 0 / 0.5)');
    document.documentElement.style.setProperty('--scroll-thumb', claro ? 'rgb(255 255 255 / .28)' : 'rgb(0 0 0 / .35)');
  });
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('--scroll-thumb');
      document.body.style.removeProperty('background');
    },
    []
  );

  const rotulo = (id: (typeof REGUA)[number]) =>
    id === 'topo' ? t.stageLabel : id === 'formacao' ? t.sections.formacao.title : t.nav[id];

  return (
    <div className="e" ref={raiz}>
      <nav className="e-regua" aria-label={t.navLabel}>
        {REGUA.map((id) => (
          <a key={id} href={`#${id}`} aria-current={secao === id ? 'true' : undefined}>
            <span className="e-regua__tom" style={{ background: rgb(cinzaDe(id)) }} />
            <span className="e-regua__nome">{rotulo(id)}</span>
          </a>
        ))}
      </nav>
      <div className="e-idioma">
        <LocaleSwitch />
      </div>

      <main id="conteudo">
        <section id="topo" className="e-topo" aria-label={t.stageLabel}>
          <h1>
            <span>Luiz Filipe</span> <span>Miranda</span>
          </h1>
          <div className="e-topo__retrato">
            <Retrato luz={ESCURO} />
          </div>
          <div className="e-topo__base">
            <p>
              {site.heroProof.current}
              <span>{person.city}</span>
            </p>
            <Provas className="e-provas" />
            <AcoesHero />
          </div>
        </section>

        <section id="posicao" className="e-posicao" aria-label={t.positioningTitle}>
          <p className="e-posicao__frase">{site.positioning}</p>
          <p>{site.positioningNote}</p>
        </section>

        <section id="produto" className="e-secao e-produto">
          <Titulo {...t.sections.produto} />
          <a className="e-produto__foto" href={link(produto.path)}>
            <img src={produto.cover.src} alt={produto.cover.alt} loading="lazy" width={1800} height={1125} />
          </a>
          <div className="e-produto__texto">
            <div>
              <h3>{produto.name}</h3>
              <p>{produto.status}</p>
            </div>
            <div>
              <p className="p-forte">{produto.promise}</p>
              <p>{produto.pitch}</p>
              <AcoesProduto />
            </div>
          </div>
        </section>

        <section id="experiencia" className="e-secao">
          <Titulo {...t.sections.experiencia} />
          <ol className="e-cargos">
            {site.roles.map((role) => (
              <li key={role.company}>
                <Cargo role={role} />
              </li>
            ))}
          </ol>
        </section>

        <section id="cases" className="e-secao">
          <Titulo {...t.sections.cases} />
          <ul className="e-cases">
            {cases.map((item, i) => (
              <li key={item.slug} id={`caso-${i}`}>
                <a href={link(`/cases/${item.slug}`)} aria-label={t.seeCaseNamed(item.name)}>
                  <h3>{item.name}</h3>
                  <div className="e-case__foto">
                    <Capa study={item} />
                  </div>
                  <div className="e-case__texto">
                    <p>{item.challenge?.short ?? item.context}</p>
                    <p className="p-forte">{item.headline}</p>
                    <span className="p-link">{t.seeCase}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="toolbox" className="e-secao">
          <Titulo {...t.sections.toolbox} />
          <ul className="e-tools">
            {ferramentas.map((tool) => (
              <li key={tool.slug}>
                <a href={link(`/toolbox/${tool.slug}`)}>
                  <h3>{tool.name}</h3>
                  <div>
                    <p>{tool.pitch}</p>
                    <span className="p-link">{t.toolbox.open}</span>
                  </div>
                </a>
              </li>
            ))}
            <li className="e-tools__breve">{t.toolbox.soon}</li>
          </ul>
        </section>

        <section id="stack" className="e-secao">
          <Titulo {...t.sections.stack} />
          <dl className="e-stack">
            {site.stackGroups.map((g) => (
              <div key={g.label}>
                <dt>{g.label}</dt>
                <dd>{g.items.join(' ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="formacao" className="e-secao">
          <Titulo {...t.sections.formacao} />
          <div className="e-cursos">
            {site.education.map((entry) => (
              <article key={entry.school}>
                <Curso entry={entry} />
              </article>
            ))}
          </div>
        </section>

        <section id="contato" className="e-contato">
          <div className="e-contato__texto">
            <h2>{t.sections.contato.title}</h2>
            <p>{t.sections.contato.aside}</p>
            <Contatos className="e-contatos" />
          </div>
          <div className="e-contato__retrato">
            <Retrato luz={CLARO} />
          </div>
          <Rodape />
        </section>
      </main>
    </div>
  );
}

function Titulo({ title, aside }: { title: string; aside?: string }) {
  return (
    <header className="e-titulo">
      <h2>{title}</h2>
      {aside ? <p>{aside}</p> : null}
    </header>
  );
}
