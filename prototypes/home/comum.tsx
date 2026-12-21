import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { CoverVideo } from '../../src/components/CaseVideo';
import { SweepLink } from '../../src/components/SweepLink';
import { getCases, type CaseStudy } from '../../src/data/cases';
import { useProduct } from '../../src/data/product';
import { person, useSite, type Role, type SiteContent } from '../../src/data/site';
import { useToolbox } from '../../src/data/toolbox';
import { useUi } from '../../src/data/ui';
import { localePath, useLocale } from '../../src/lib/locale';
import { pegarMotor, RETRATO, type Luz } from './luz';

export const NAV = ['produto', 'experiencia', 'cases', 'toolbox', 'stack', 'contato'] as const;

/** Tudo que a home mostra hoje, vindo dos mesmos arquivos de dados da produção. */
export function useConteudo() {
  const locale = useLocale();
  return {
    t: useUi(),
    site: useSite(),
    produto: useProduct(),
    ferramentas: useToolbox(),
    cases: getCases(locale),
    link: (path: string) => localePath(locale, path)
  };
}

export type RetratoRef = { desenhar: (luz: Luz) => void };

/** O retrato iluminado por uma lâmpada virtual. Sem WebGL, fica a foto normal. */
export function Retrato({ ref, luz, className }: { ref?: Ref<RetratoRef>; luz: Luz; className?: string }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const atual = useRef(luz);
  const pintar = useRef<() => void>(() => {});
  const [semGl, setSemGl] = useState(false);

  useImperativeHandle(ref, () => ({
    desenhar: (nova) => {
      atual.current = nova;
      pintar.current();
    }
  }));

  useEffect(() => {
    atual.current = luz;
    pintar.current();
  }, [luz]);

  useEffect(() => {
    let vivo = true;
    const canvas = tela.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let observador: ResizeObserver | undefined;
    pegarMotor().then((motor) => {
      if (!vivo) return;
      if (!motor) {
        setSemGl(true);
        return;
      }
      pintar.current = () => {
        const n = canvas.width;
        const fonte = motor(atual.current, n);
        ctx.clearRect(0, 0, n, n);
        ctx.drawImage(fonte, 0, 0, n, n, 0, 0, n, n);
      };
      observador = new ResizeObserver(() => {
        const n = Math.max(1, Math.min(1400, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))));
        if (canvas.width !== n) canvas.width = canvas.height = n;
        pintar.current();
      });
      observador.observe(canvas);
    });
    return () => {
      vivo = false;
      pintar.current = () => {};
      observador?.disconnect();
    };
  }, []);

  if (semGl) return <img className={className} src={RETRATO} alt={person.name} style={{ filter: 'grayscale(1)' }} />;
  return <canvas ref={tela} className={className} role="img" aria-label={person.name} width={1} height={1} />;
}

/** Roda uma vez por quadro enquanto a página rola ou muda de tamanho. */
export function useAoRolar(fn: () => void) {
  const atual = useRef(fn);
  atual.current = fn;
  useLayoutEffect(() => {
    let quadro = 0;
    const pedir = () => {
      quadro ||= requestAnimationFrame(() => {
        quadro = 0;
        atual.current();
      });
    };
    atual.current();
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    // Imagens e fontes mudam a altura das seções depois da primeira medida.
    const ro = new ResizeObserver(pedir);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(quadro);
      removeEventListener('scroll', pedir);
      removeEventListener('resize', pedir);
      ro.disconnect();
    };
  }, []);
}

/**
 * Em que seção a tela está, com casas decimais: 2.4 = 40% da passagem da 2 para a
 * 3. A passagem dura pouco mais de meia tela; no resto da seção o valor fica parado.
 */
export function lerPosicao(ids: readonly string[]): number {
  const vh = innerHeight;
  let p = 0;
  for (const id of ids.slice(1)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const x = Math.min(1, Math.max(0, (vh * 0.9 - el.getBoundingClientRect().top) / (vh * 0.55)));
    p += x * x * (3 - 2 * x);
  }
  return p;
}

/** Valor da trilha na posição p, misturando os dois vizinhos. */
export function naTrilha(chaves: number[][], p: number): number[] {
  const i = Math.min(chaves.length - 1, Math.floor(p));
  const a = chaves[i];
  const b = chaves[Math.min(chaves.length - 1, i + 1)];
  return a.map((v, k) => v + (b[k] - v) * (p - i));
}

export function Capa({ study }: { study: CaseStudy }) {
  if (study.video) return <CoverVideo src={study.video.src} poster={study.video.poster} />;
  return study.screens?.[0] ? <img src={study.screens[0].src} alt="" loading="lazy" width={1800} height={1125} /> : null;
}

export function Provas({ className }: { className: string }) {
  const { site } = useConteudo();
  return (
    <dl className={className}>
      {site.heroProof.metrics.map((m) => (
        <div key={m.label}>
          <dt>{m.value}</dt>
          <dd>{m.label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AcoesHero() {
  const { t, site } = useConteudo();
  return (
    <div className="p-acoes">
      <a className="button button--solid" href="#cases">
        {t.seeCases}
      </a>
      <a className="button" href={site.cv} download>
        {t.downloadCv}
      </a>
    </div>
  );
}

export function AcoesProduto() {
  const { t, produto, link } = useConteudo();
  return (
    <div className="p-acoes">
      <a className="button button--solid" href={produto.cta.href}>
        {produto.cta.label}
      </a>
      <a className="button" href={link(produto.path)}>
        {t.product.seePage}
      </a>
      <a className="p-link" href={`${link(produto.path)}#como-construi`}>
        {t.product.howBuilt}
      </a>
    </div>
  );
}

export function Cargo({ role }: { role: Role }) {
  return (
    <>
      <header className="p-cargo__id">
        <h3>
          {role.href ? (
            <a href={role.href} target="_blank" rel="noreferrer">
              {role.company}
            </a>
          ) : (
            role.company
          )}
        </h3>
        <p>{role.title}</p>
        <p className="reading">{role.period}</p>
      </header>
      <div className="p-cargo__corpo">
        <p className="p-forte">{role.summary}</p>
        <ul className="p-pontos">
          {role.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <p className="p-techs">{role.stack.join(' · ')}</p>
      </div>
    </>
  );
}

export function Curso({ entry }: { entry: SiteContent['education'][number] }) {
  const t = useUi();
  return (
    <>
      <header className="p-curso__id">
        <h3>{entry.school}</h3>
        <p>{entry.course}</p>
        <p className="reading">{entry.period}</p>
      </header>
      <div className="p-curso__corpo">
        <dl>
          <dt className="meta">{t.eduAbout}</dt>
          <dd>{entry.about}</dd>
          <dt className="meta">{t.eduProgram}</dt>
          <dd>{entry.program}</dd>
          <dt className="meta">{t.eduTopics}</dt>
          <dd>
            <ul className="p-pontos">
              {entry.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </dd>
          {entry.project ? (
            <>
              <dt className="p-forte">{entry.project.name}</dt>
              <dd>{entry.project.body}</dd>
            </>
          ) : null}
        </dl>
      </div>
    </>
  );
}

export function Contatos({ className }: { className: string }) {
  return (
    <ul className={className}>
      <li>
        <SweepLink href={`mailto:${person.email}`}>{person.email}</SweepLink>
      </li>
      <li>
        <SweepLink href={person.github.href} external>
          {person.github.label}
        </SweepLink>
      </li>
      <li>
        <SweepLink href={person.linkedin.href} external>
          {person.linkedin.label}
        </SweepLink>
      </li>
    </ul>
  );
}

export function Rodape(): ReactNode {
  return (
    <footer className="p-rodape">
      <p>{person.fullName}</p>
      <p>{person.city}</p>
    </footer>
  );
}
