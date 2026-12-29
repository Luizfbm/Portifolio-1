import { Link } from 'react-router-dom';
import type { Product } from '../data/product';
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
      <Link className="product__built-link varre" to={`${page}#como-construi`}>
        {t.howBuilt}
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}
