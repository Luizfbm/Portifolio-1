import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCases, getFixaCase } from '../data/cases';
import { useProduct } from '../data/product';
import { useUi } from '../data/ui';
import { localePath, useLocale } from '../lib/locale';
import { CaseBody, CaseScreens } from '../components/CaseBody';
import { ProductActions, ProductStatus } from '../components/ProductFeature';
import { SiteHeader } from '../components/SiteHeader';

const index = (n: number) => String(n).padStart(2, '0');

/**
 * Página do Fixa em duas partes: em cima, para quem vai usar (promessa, passos,
 * prints, com o que contar e o acesso); embaixo, em "Como construí", o case técnico.
 */
export default function ProductPage() {
  const ui = useUi();
  const t = ui.product;
  const locale = useLocale();
  const product = useProduct();
  const study = getFixaCase(locale);
  const firstCase = getCases(locale)[0];

  useEffect(() => {
    document.title = `${product.name} · ${product.promise.replace(/\.$/, '')} · Luiz Filipe Miranda`;
  }, [product]);

  return (
    <>
      <SiteHeader />
      <main className="case product-page" id="conteudo">
        <header className="case__head">
          <div className="shell">
            <Link className="case__back" to={localePath(locale, '/#produto')}>
              <span className="case__back-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path
                    d="m12 19l-7-7l7-7m7 7H5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="varre varre--nav">{t.back}</span>
            </Link>
            <p className="case__context product-page__name">{product.name}</p>
            <h1 className="case__title">{product.promise}</h1>
            <p className="case__summary">{product.summary}</p>
            <ProductStatus product={product} className="product-page__status" />
            <ProductActions product={product} />
            {product.languageNote ? <p className="product__lang meta">{product.languageNote}</p> : null}
          </div>
        </header>

        <div className="shell">
          <section className="case__block" aria-labelledby="passos-title">
            <h2 id="passos-title">{t.steps}</h2>
            <ol className="points product-steps">
              {product.steps.map((step, i) => (
                <li key={step.title}>
                  <span className="reading">{index(i + 1)}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="case__block" aria-labelledby="app-title">
            <h2 id="app-title">{t.app}</h2>
            <CaseScreens study={study} />
          </section>

          <section className="case__block" aria-labelledby="contar-title">
            <h2 id="contar-title">{t.facts}</h2>
            <ul className="points product-facts">
              {product.facts.map((fact) => (
                <li key={fact.title}>
                  <h3>{fact.title}</h3>
                  <p>{fact.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="product-built" id="como-construi" aria-labelledby="como-construi-title">
            <header className="product-built__head">
              <h2 id="como-construi-title" className="product-built__title">
                {t.howBuilt}
              </h2>
              <p className="case__prose">{t.builtLead}</p>
            </header>
            <CaseBody study={study} withScreens={false} />
          </section>

          <nav className="case__next" aria-label={ui.caseNextLabel}>
            <Link to={localePath(locale, `/cases/${firstCase.slug}`)}>
              <span className="meta">{ui.caseNext}</span>
              <span className="case__next-name varre varre--nav">{firstCase.name}</span>
            </Link>
          </nav>
        </div>
      </main>
    </>
  );
}
