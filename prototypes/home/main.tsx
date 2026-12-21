import { StrictMode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '../../src/styles/fonts.css';
import '../../src/styles/tokens.css';
import '../../src/styles/base.css';
import '../../src/styles/studio.css';
import { useUi } from '../../src/data/ui';
import { jumpTo, useSmoothScroll } from '../../src/lib/smoothScroll';
import { ThemeProvider } from '../../src/lib/theme';
import { DoEscuroAoClaro } from './DoEscuroAoClaro';
import { FolhaDeContato } from './FolhaDeContato';
import { Refletor } from './Refletor';
import './comum.css';
import './picker.css';

const VARIANTES = [
  { nome: 'Refletor', chave: 'refletor', Tela: Refletor },
  { nome: 'Folha de contato', chave: 'folha', Tela: FolhaDeContato },
  { nome: 'Do escuro ao claro', chave: 'exposicao', Tela: DoEscuroAoClaro }
];

const SECOES = ['topo', 'posicao', 'produto', 'experiencia', 'cases', 'toolbox', 'stack', 'formacao', 'contato'];

function secaoNaTela(): string {
  let atual = 'topo';
  for (const id of SECOES) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) atual = id;
  }
  return atual;
}

function lerInicial(): number {
  const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10);
  return v >= 1 && v <= VARIANTES.length ? v - 1 : 0;
}

function Bancada() {
  useSmoothScroll();
  const t = useUi();
  const [{ i, vez }, setEstado] = useState(() => ({ i: lerInicial(), vez: 0 }));
  const destino = useRef<string | null>(null);
  const { chave, Tela } = VARIANTES[i];

  // Trocar de versão mantém a seção, para comparar o mesmo trecho; repetir volta ao topo.
  const trocar = useCallback((n: number) => {
    destino.current = secaoNaTela();
    setEstado((e) => ({ i: n, vez: e.vez + 1 }));
  }, []);
  const repetir = useCallback(() => {
    destino.current = 'topo';
    setEstado((e) => ({ ...e, vez: e.vez + 1 }));
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.proto = chave;
    document.documentElement.lang = t.htmlLang;
    const url = new URL(location.href);
    url.searchParams.set('v', String(i + 1));
    history.replaceState(null, '', url);
  }, [chave, i, t]);

  useEffect(() => {
    const id = destino.current;
    if (!id) return;
    const el = document.getElementById(id);
    jumpTo(id === 'topo' || !el ? 0 : el);
  }, [vez]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName) || alvo.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= VARIANTES.length) trocar(num - 1);
      else if (e.key === 'ArrowRight') trocar((i + 1) % VARIANTES.length);
      else if (e.key === 'ArrowLeft') trocar((i - 1 + VARIANTES.length) % VARIANTES.length);
      else if (e.key === 'r' || e.key === 'R') repetir();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [i, trocar, repetir]);

  return (
    <>
      <div className="proto" key={vez}>
        <Tela />
      </div>
      <Picker atual={i} trocar={trocar} repetir={repetir} />
    </>
  );
}

function Picker({ atual, trocar, repetir }: { atual: number; trocar: (n: number) => void; repetir: () => void }) {
  const nav = useRef<HTMLElement>(null);
  const realce = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const mover = () => {
      const el = nav.current?.querySelectorAll<HTMLElement>('.proto-picker-item')[atual];
      if (!el || !realce.current) return;
      realce.current.style.width = `${el.offsetWidth}px`;
      realce.current.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    mover();
    addEventListener('resize', mover);
    return () => removeEventListener('resize', mover);
  }, [atual]);

  useEffect(() => {
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => nav.current?.setAttribute('data-ready', ''));
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, []);

  return (
    <nav className="proto-picker" aria-label="Prototype variants" ref={nav}>
      <span className="proto-picker-highlight" aria-hidden="true" ref={realce} />
      {VARIANTES.map((v, n) => (
        <button
          key={v.chave}
          type="button"
          className="proto-picker-item"
          data-active={n === atual ? '' : undefined}
          aria-current={n === atual ? 'true' : undefined}
          onClick={() => trocar(n)}
        >
          {v.nome}
        </button>
      ))}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button type="button" className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={repetir}>
        ↻
      </button>
    </nav>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <MemoryRouter>
        <Bancada />
      </MemoryRouter>
    </ThemeProvider>
  </StrictMode>
);
