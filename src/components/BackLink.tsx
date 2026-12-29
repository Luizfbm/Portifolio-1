import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** O voltar das páginas de dentro. Aparece no topo e no fim, para ninguém ter que rolar tudo de volta. */
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="case__back" to={to}>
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
      <span className="varre varre--nav">{children}</span>
    </Link>
  );
}
