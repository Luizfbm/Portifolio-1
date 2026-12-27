import { useUi } from '../data/ui';
import { localePath, useLocale } from '../lib/locale';
import { LocaleSwitch } from './LocaleSwitch';

/** O mesmo menu da home, nas páginas de dentro. Os links saem deste app: a home é outra página. */
export function SiteHeader() {
  const t = useUi();
  const locale = useLocale();
  const items = [
    ['experiencia', t.nav.experiencia],
    ['cases', t.nav.cases],
    ['stack', t.nav.stack],
    ['contato', t.nav.contato]
  ];

  return (
    <header className="bar">
      <a className="bar__name" href={localePath(locale, '/')}>
        Luiz Filipe Miranda
      </a>
      <nav className="bar__nav" aria-label={t.navLabel}>
        {items.map(([id, label]) => (
          <a key={id} href={localePath(locale, `/#${id}`)}>
            {label}
          </a>
        ))}
        <LocaleSwitch />
      </nav>
    </header>
  );
}
