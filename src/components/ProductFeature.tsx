import { Link } from 'react-router-dom';
import { useProduct, type Product } from '../data/product';
import { useUi } from '../data/ui';
import { localePath, useLocale } from '../lib/locale';

/** O status com o ponto, sem cor de destaque: a paleta continua a da foto. */
export function ProductStatus({ product, className = '' }: { product: Product; className?: string }) {
  return (
    <p className={`product__status meta ${className}`.trim()}>
      <span className="product__dot" aria-hidden="true" />
      {product.status}
    </p>
  );
}

/**
 * O botão de acesso (hoje "Quero testar", por e-mail; depois "Criar conta") e
 * os caminhos para a página do produto e para a parte técnica dela.
 */
export function ProductActions({ product, withPageLink = false }: { product: Product; withPageLink?: boolean }) {
  const t = useUi().product;
  const locale = useLocale();
  const page = localePath(locale, product.path);

  return (
    <div className="product__actions">
      <a
        className="button button--solid"
        href={product.cta.href}
        {...(product.cta.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {product.cta.label}
      </a>
      {withPageLink ? (
        <Link className="button" to={page}>
          {t.seePage}
        </Link>
      ) : null}
      <Link className="product__built-link" to={`${page}#como-construi`}>
        {t.howBuilt}
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}

/** O bloco da home: o produto que estou construindo, logo depois do posicionamento. */
export function ProductFeature() {
  const locale = useLocale();
  const product = useProduct();
  const page = localePath(locale, product.path);

  return (
    <article className="product plate" aria-labelledby="produto-nome">
      <div className="product__text">
        <ProductStatus product={product} />
        <h3 id="produto-nome" className="product__name">
          <Link to={page}>{product.name}</Link>
        </h3>
        <p className="product__promise">{product.promise}</p>
        <p className="product__pitch">{product.pitch}</p>
        {product.languageNote ? <p className="product__lang meta">{product.languageNote}</p> : null}
        <ProductActions product={product} withPageLink />
      </div>
      <Link className="product__frame" to={page} tabIndex={-1} aria-hidden="true">
        <img src={product.cover.src} alt="" loading="lazy" />
      </Link>
    </article>
  );
}
